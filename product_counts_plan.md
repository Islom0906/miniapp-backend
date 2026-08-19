## Goal Description
Foydalanuvchi do'konda (Storefront) mahsulotlarni filtrlayotganda quyidagi ma'lumotlarni ko'rishi kerak:
1. **Har bir kategoriyada qancha mahsulot borligi** (Product count per category).
2. **Har bir dinamik filtr qiymatida qancha mahsulot borligi** (Product count per filter value).

Ushbu ma'lumotlarni taqdim etish uchun mavjud `v1/store/categories` va `v1/store/products/filters` API-lariga mos ravishda yangi parametrlarni qo'shamiz va orqa fonda (backend) MongoDB-ning yuqori unumdorlikka ega bo'lgan **aggregation** pipeline-laridan foydalanamiz.

---

## User Review Required
> [!IMPORTANT]
> - Mavjud API-larning ishlashiga va oldingi mijoz (frontend) kodlariga ta'sir qilmasligi (backward compatibility) uchun yangi imkoniyatlarni ixtiyoriy query parametrlari (`includeProductCount` va `includeCounts`) orqali faollashtiradigan qilamiz.
> - Mahsulot sonini hisoblashda faqat o'chirilmagan (`isDeleted != true`) va sotuvda bor (`inStock != false`) mahsulotlar hisobga olinadi.

---

## Open Questions
- Ushbu filtrlash va hisoblashda faqat sotuvda bor (`inStock`) mahsulotlarni hisoblash yetarlimi yoki sotuvda tugagan mahsulotlar soni ham ko'rinishi kerakmi? (Rejada hozircha faqat sotuvda bor mahsulotlar hisoblanishi ko'zda tutilgan).

---

## Proposed Changes

### 1. Product Moduli (Product counts / calculations)
Mahsulotlar sonini kategoriyalar va filtrlar kesimida hisoblash logikasini qo'shamiz.

#### [MODIFY] [product.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/product.service.ts)
- `getProductCountsByCategory(tenantId: string)` yangi metodini qo'shamiz. U berilgan tenant bo'yicha mahsulotlarni kategoriyalar kesimida guruhlab sonini hisoblaydi.
- `getAvailableFiltersWithCounts(tenantId: string, categoryId?: string)` yangi metodini qo'shamiz. U MongoDB aggregation pipeline yordamida har bir dinamik atribut (rang, o'lcham va h.k.) qiymatlarining mahsulotlar sonini hisoblab beradi.

##### Kutilayotgan o'zgarishlar diffi:
```typescript
  // src/modules/product/product.service.ts fayliga qo'shiladigan metodlar:

  async getProductCountsByCategory(tenantId: string): Promise<Record<string, number>> {
    const counts = await this.productModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          isDeleted: { $ne: true },
          inStock: { $ne: false }
        }
      },
      {
        $group: {
          _id: '$categoryId',
          count: { $sum: 1 }
        }
      }
    ]).exec();

    const countsMap: Record<string, number> = {};
    for (const item of counts) {
      if (item._id) {
        countsMap[item._id.toString()] = item.count;
      }
    }
    return countsMap;
  }

  async getAvailableFiltersWithCounts(
    tenantId: string,
    categoryId?: string,
  ): Promise<Record<string, { value: string; count: number }[]>> {
    const match: any = {
      tenantId: new Types.ObjectId(tenantId),
      isDeleted: { $ne: true },
      inStock: { $ne: false },
      attributes: { $exists: true, $ne: null }
    };

    if (categoryId) {
      match.categoryId = new Types.ObjectId(categoryId);
    }

    const result = await this.productModel.aggregate([
      { $match: match },
      { $project: { attributesArray: { $objectToArray: '$attributes' } } },
      { $unwind: '$attributesArray' },
      {
        $group: {
          _id: {
            key: '$attributesArray.k',
            value: '$attributesArray.v'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.key',
          values: {
            $push: {
              value: '$_id.value',
              count: '$count'
            }
          }
        }
      }
    ]).exec();

    const filters: Record<string, { value: string; count: number }[]> = {};
    if (result && result.length > 0) {
      for (const item of result) {
        if (item._id && item.values) {
          filters[item._id] = item.values;
        }
      }
    }

    return filters;
  }
```

#### [MODIFY] [product-public.controller.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/product/product-public.controller.ts)
- `GET /v1/store/products/filters` metodini `includeCounts` parametri bilan kengaytiramiz.

##### O'zgarishlar diffi:
```typescript
  @Get('filters')
  @ApiOperation({ summary: 'Get all available dynamic filters (attributes) for a tenant (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'categoryId', required: false, description: 'Optional Category ID' })
  @ApiQuery({ name: 'includeCounts', required: false, type: Boolean, description: 'Include count of products for each filter value' })
  async getFilters(
    @Query('tenantId') tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('includeCounts') includeCounts?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    if (includeCounts === 'true') {
      return this.productService.getAvailableFiltersWithCounts(tenantId, categoryId);
    }

    return this.productService.getAvailableFilters(tenantId, categoryId);
  }
```

---

### 2. Category Moduli (Category with product count)
Kategoriyalarni chaqirganda ularga tegishli mahsulotlar sonini qo'shib qaytarish imkoniyatini yaratamiz.

#### [MODIFY] [category.module.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/category/category.module.ts)
- `CategoryModule` ga `ProductModule` ni import qilamiz, shunda `CategoryService` ichida `ProductService` metodlarini ishlatishimiz mumkin bo'ladi.

##### O'zgarishlar diffi:
```typescript
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }]),
    ProductModule, // ProductService-ni ishlatish uchun qo'shildi
  ],
  ...
})
```

#### [MODIFY] [category.service.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/category/category.service.ts)
- `ProductService` ni inject qilamiz.
- `findAllByTenant` metodini o'zgartirib, ixtiyoriy `includeProductCount` parametri orqali mahsulot sonini hisoblab qo'shadigan qilamiz.

##### O'zgarishlar diffi:
```typescript
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    private readonly productService: ProductService, // Inject qilindi
  ) {}

  async findAllByTenant(tenantId: string, includeProductCount = false): Promise<any[]> {
    const categories = await this.categoryModel.find({ tenantId: new Types.ObjectId(tenantId), isDeleted: { $ne: true } })
      .populate('image')
      .exec();

    if (!includeProductCount) {
      return categories;
    }

    const countsMap = await this.productService.getProductCountsByCategory(tenantId);
    return categories.map(cat => {
      const plain = cat.toObject();
      plain.productCount = countsMap[plain.id] || 0;
      return plain;
    });
  }
```

#### [MODIFY] [category-public.controller.ts](file:///home/islom/WebstormProjects/miniapp-backend/src/modules/category/category-public.controller.ts)
- `GET /v1/store/categories` metodini `includeProductCount` query parametridan foydalanadigan qilib o'zgartiramiz.

##### O'zgarishlar diffi:
```typescript
  @Get()
  @ApiOperation({ summary: 'Retrieve all categories by Tenant ID (Storefront)' })
  @ApiQuery({ name: 'tenantId', required: true, description: 'Tenant ID' })
  @ApiQuery({ name: 'includeProductCount', required: false, type: Boolean, description: 'Include product count in each category' })
  async findAll(
    @Query('tenantId') tenantId: string,
    @Query('includeProductCount') includeProductCount?: string,
  ) {
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }
    const withCount = includeProductCount === 'true';
    return this.categoryService.findAllByTenant(tenantId, withCount);
  }
```

---

## Verification Plan

### Manual Verification
O'zgarishlarni tekshirish uchun mahalliy serverni ishga tushirib, API-larni tekshiramiz:

1. **Category product counts:**
   `GET http://localhost:3000/v1/store/categories?tenantId=<tenant_id>&includeProductCount=true`
   Kutilayotgan natijada har bir kategoriya ob'ektida `productCount: <number>` maydoni bo'lishi kerak.

2. **Filter counts:**
   `GET http://localhost:3000/v1/store/products/filters?tenantId=<tenant_id>&includeCounts=true`
   Kutilayotgan natijada filtr qiymatlari soni bilan birga qaytishi kerak (masalan: `{"color": [{"value": "Red", "count": 3}]}`).
