# Read API Contracts

Ushbu kontraktlar optimallashtirish davomida barcha GET va GET by ID so'rovlarining tashqi API javob formati o'zgarmasligini (backward compatibility) kafolatlaydi.

---

## 1. Product Endpoints

### `GET /api/v1/store/products`
- **Query Params**: `categoryId`, `minPrice`, `maxPrice`, `search`, `page`, `limit`, `onlyInStock`, dynamic attributes
- **Response (200 OK)**:
  ```json
  {
    "data": [
      {
        "_id": "651234...",
        "title": "Samsung Galaxy S24",
        "price": 12000000,
        "discount_price": 11000000,
        "imageIds": [
          {
            "_id": "65555...",
            "url": "https://...",
            "name": "image.jpg"
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 45,
      "totalPages": 5
    }
  }
  ```

### `GET /api/v1/store/products/:id`
- **Response (200 OK)**:
  ```json
  {
    "_id": "651234...",
    "title": "Samsung Galaxy S24",
    "price": 12000000,
    "categoryId": {
      "_id": "65333...",
      "name": "Smartfonlar"
    },
    "imageIds": [
      {
        "_id": "65555...",
        "url": "https://..."
      }
    ],
    "variants": [],
    "characteristics": []
  }
  ```

---

## 2. Order Endpoints

### `GET /api/tenant-admin/orders`
- **Query Params**: `status` (ixtiyoriy)
- **Response (200 OK)**:
  ```json
  [
    {
      "_id": "65999...",
      "orderId": 1024,
      "status": "NEW",
      "totalPrice": 12000000,
      "clientId": {
        "_id": "65888...",
        "firstName": "Ali",
        "phone": "+998901234567"
      },
      "items": [
        {
          "productId": {
            "_id": "651234...",
            "title": "Samsung Galaxy S24",
            "imageIds": []
          },
          "quantity": 1,
          "price": 12000000
        }
      ],
      "createdAt": "2026-10-02T12:00:00.000Z"
    }
  ]
  ```

---

## 3. Category Endpoints

### `GET /api/v1/store/categories` / `GET /api/tenant-admin/categories`
- **Response (200 OK)**:
  ```json
  [
    {
      "_id": "65333...",
      "name": "Smartfonlar",
      "image": {
        "_id": "65111...",
        "url": "https://..."
      },
      "productCount": 120
    }
  ]
  ```
