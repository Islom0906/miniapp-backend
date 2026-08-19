import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { TenantService } from '../../modules/tenant/tenant.service';

@Injectable()
export class ProductPricingInterceptor implements NestInterceptor {
  constructor(private readonly tenantService: TenantService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const isStorefront = request.url.includes('/v1/store');

    if (!isStorefront) {
      return next.handle();
    }

    return next.handle().pipe(
      mergeMap((data) => {
        if (!data) return from([data]);

        // Attempt to find tenantId
        const tenantId = request.query.tenantId || this.extractTenantId(data);
        if (!tenantId) {
          return from([this.stripCostPrice(data)]);
        }

        return from(this.tenantService.getActiveRate(tenantId).then(async (rate) => {
          const cleanData = this.stripCostPrice(data);
          if (rate === 1) {
            return cleanData;
          }
          return this.convertPrices(cleanData, rate);
        }));
      }),
    );
  }

  private stripCostPrice(obj: any): any {
    if (!obj || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return obj;
    if (obj.constructor && (obj.constructor.name === 'ObjectId' || obj.constructor.name === 'ObjectID')) return obj;

    if (Array.isArray(obj)) {
      return obj.map(item => this.stripCostPrice(item));
    }

    // Convert Mongoose documents to plain objects if applicable
    const plain = obj.toJSON ? obj.toJSON() : obj;
    if (!plain || typeof plain !== 'object') return plain;
    const clean = { ...plain };

    if (clean.cost_price !== undefined) {
      delete clean.cost_price;
    }

    if (clean.variants && Array.isArray(clean.variants)) {
      clean.variants = clean.variants.map((v: any) => {
        const newV = { ...v };
        delete newV.cost_price;
        return newV;
      });
    }

    for (const key of Object.keys(clean)) {
      if (key === '_id' || key === 'id' || key === 'tenantId' || key === 'clientId' || key === 'categoryId') {
        continue;
      }
      clean[key] = this.stripCostPrice(clean[key]);
    }

    return clean;
  }

  private extractTenantId(obj: any): string | null {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.tenantId) return obj.tenantId.toString();
    if (Array.isArray(obj)) {
      for (const item of obj) {
        const id = this.extractTenantId(item);
        if (id) return id;
      }
    } else {
      for (const key of Object.keys(obj)) {
        const id = this.extractTenantId(obj[key]);
        if (id) return id;
      }
    }
    return null;
  }

  private convertPrices(obj: any, rate: number): any {
    if (!obj || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return obj;
    if (obj.constructor && (obj.constructor.name === 'ObjectId' || obj.constructor.name === 'ObjectID')) return obj;

    if (Array.isArray(obj)) {
      return obj.map(item => this.convertPrices(item, rate));
    }

    // Check if it's a product
    const isProduct = obj.price !== undefined && obj.title !== undefined && obj.categoryId !== undefined;
    if (isProduct) {
      const plain = obj.toJSON ? obj.toJSON() : obj;
      if (!plain || typeof plain !== 'object') return plain;
      const converted = { ...plain };
      
      converted.price = converted.price * rate;
      if (converted.discount_price) {
        converted.discount_price = converted.discount_price * rate;
      }
      if (converted.variants) {
        converted.variants = converted.variants.map((v: any) => {
          const newV = { ...v };
          if (newV.price) newV.price = newV.price * rate;
          if (newV.discount_price) newV.discount_price = newV.discount_price * rate;
          return newV;
        });
      }
      return converted;
    }

    // Recurse into fields (e.g. if the product is inside favorites, orders, carts, etc.)
    const newObj = { ...obj };
    for (const key of Object.keys(newObj)) {
      // Prevent infinite loops on MongoDB ObjectId or large objects that are not raw payloads
      if (key === '_id' || key === 'id' || key === 'tenantId' || key === 'clientId' || key === 'categoryId') {
        continue;
      }
      newObj[key] = this.convertPrices(newObj[key], rate);
    }
    return newObj;
  }
}
