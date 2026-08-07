# 🧪 Banner API Testing Guide

## Postman Collection

### 1️⃣ Environment Setup

Create Postman environment with:
```json
{
  "base_url": "http://localhost:4100/api",
  "jwt_token": "your-jwt-token-here",
  "tenant_id": "your-tenant-id",
  "image_id": "",
  "product_id": "",
  "category_id": "",
  "banner_id": ""
}
```

---

## 2️⃣ cURL Examples

### A. Upload Image

```bash
curl -X POST http://localhost:4100/api/file/medias \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "media=@/path/to/banner-image.jpg"
```

**Response:**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "url": "/medias/abc-123.jpg",
    "name": "banner-image.jpg",
    "storedName": "abc-123.jpg"
  }
]
```

**Save imageId:** `65a1b2c3d4e5f6g7h8i9j0k1`

---

### B. Get All Products

```bash
curl -X GET http://localhost:4100/api/tenant-admin/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
[
  {
    "_id": "65f9e8d7c6b5a4f3e2d1c0b9",
    "title": "iPhone 15 Pro 256GB",
    "price": 1299,
    "categoryId": "65f9e8d7c6b5a4f3e2d1c0b8"
  }
]
```

**Save productId:** `65f9e8d7c6b5a4f3e2d1c0b9`

---

### C. Get All Categories

```bash
curl -X GET http://localhost:4100/api/tenant-admin/categories \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
[
  {
    "_id": "65f9e8d7c6b5a4f3e2d1c0b8",
    "name": "Smartfonlar"
  }
]
```

**Save categoryId:** `65f9e8d7c6b5a4f3e2d1c0b8`

---

### D. Create Banner (Product)

```bash
curl -X POST http://localhost:4100/api/tenant-admin/banners \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "linkType": "product",
    "linkId": "65f9e8d7c6b5a4f3e2d1c0b9",
    "title": "iPhone 15 Pro - Maxsus Chegirma!",
    "description": "Faqat 3 kun ichida 20% chegirma",
    "displayOrder": 1,
    "isActive": true
  }'
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "tenantId": "65a1b2c3d4e5f6g7h8i9j0k0",
  "imageId": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "url": "/medias/abc-123.jpg",
    "name": "banner-image.jpg",
    "storedName": "abc-123.jpg"
  },
  "linkType": "product",
  "linkId": "65f9e8d7c6b5a4f3e2d1c0b9",
  "link": "/products/65f9e8d7c6b5a4f3e2d1c0b9",
  "linkedProduct": {
    "_id": "65f9e8d7c6b5a4f3e2d1c0b9",
    "title": "iPhone 15 Pro 256GB",
    "price": 1299,
    "categoryId": "65f9e8d7c6b5a4f3e2d1c0b8"
  },
  "title": "iPhone 15 Pro - Maxsus Chegirma!",
  "description": "Faqat 3 kun ichida 20% chegirma",
  "displayOrder": 1,
  "isActive": true,
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z"
}
```

**Save bannerId:** `65a1b2c3d4e5f6g7h8i9j0k2`

---

### E. Create Banner (Category)

```bash
curl -X POST http://localhost:4100/api/tenant-admin/banners \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageId": "65a1b2c3d4e5f6g7h8i9j0k3",
    "linkType": "category",
    "linkId": "65f9e8d7c6b5a4f3e2d1c0b8",
    "title": "Yangi Smartfonlar Kolleksiyasi",
    "description": "Barcha smartfonlar bir joyda",
    "displayOrder": 2,
    "isActive": true
  }'
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k4",
  "linkType": "category",
  "linkId": "65f9e8d7c6b5a4f3e2d1c0b8",
  "link": "/categories/65f9e8d7c6b5a4f3e2d1c0b8",
  "linkedCategory": {
    "_id": "65f9e8d7c6b5a4f3e2d1c0b8",
    "name": "Smartfonlar"
  },
  "title": "Yangi Smartfonlar Kolleksiyasi",
  "displayOrder": 2,
  "isActive": true
}
```

---

### F. Get All Banners

```bash
curl -X GET http://localhost:4100/api/tenant-admin/banners \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### G. Get Single Banner

```bash
curl -X GET http://localhost:4100/api/tenant-admin/banners/65a1b2c3d4e5f6g7h8i9j0k2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### H. Update Banner

```bash
curl -X PATCH http://localhost:4100/api/tenant-admin/banners/65a1b2c3d4e5f6g7h8i9j0k2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "iPhone 15 Pro - Updated Title",
    "displayOrder": 5
  }'
```

---

### I. Toggle Active Status

```bash
curl -X PATCH http://localhost:4100/api/tenant-admin/banners/65a1b2c3d4e5f6g7h8i9j0k2/toggle-active \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "isActive": false,
  ...
}
```

---

### J. Reorder Banner

```bash
curl -X PATCH http://localhost:4100/api/tenant-admin/banners/65a1b2c3d4e5f6g7h8i9j0k2/reorder \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "displayOrder": 10
  }'
```

---

### K. Delete Banner

```bash
curl -X DELETE http://localhost:4100/api/tenant-admin/banners/65a1b2c3d4e5f6g7h8i9j0k2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "title": "iPhone 15 Pro - Maxsus Chegirma!",
  ...
}
```

---

### L. Get Active Banners (Public)

```bash
curl -X GET "http://localhost:4100/api/api/v1/store/banners?tenantId=65a1b2c3d4e5f6g7h8i9j0k0"
```

**No authentication required!**

---

## 3️⃣ Complete Testing Flow

### Step 1: Get JWT Token
```bash
curl -X POST http://localhost:4100/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "...",
    "email": "admin@example.com",
    "tenantId": "65a1b2c3d4e5f6g7h8i9j0k0"
  }
}
```

**Save token** for all subsequent requests.

---

### Step 2: Upload Banner Image
```bash
curl -X POST http://localhost:4100/api/file/medias \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "media=@./banner.jpg"
```

**Get imageId** from response.

---

### Step 3: Get Products List
```bash
curl -X GET http://localhost:4100/api/tenant-admin/products \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Select productId** from list.

---

### Step 4: Create Product Banner
```bash
curl -X POST http://localhost:4100/api/tenant-admin/banners \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "imageId": "YOUR_IMAGE_ID",
    "linkType": "product",
    "linkId": "YOUR_PRODUCT_ID",
    "title": "Test Banner",
    "isActive": true
  }'
```

**Get bannerId** from response.

---

### Step 5: Verify Public Endpoint
```bash
curl -X GET "http://localhost:4100/api/api/v1/store/banners?tenantId=YOUR_TENANT_ID"
```

**Should return** the banner you just created.

---

## 4️⃣ Postman Collection JSON

```json
{
  "info": {
    "name": "Banner Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "1. Upload Image",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "body": {
          "mode": "formdata",
          "formdata": [
            {
              "key": "media",
              "type": "file",
              "src": "/path/to/image.jpg"
            }
          ]
        },
        "url": {
          "raw": "{{base_url}}/file/medias",
          "host": ["{{base_url}}"],
          "path": ["file", "medias"]
        }
      }
    },
    {
      "name": "2. Get Products",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/tenant-admin/products",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "products"]
        }
      }
    },
    {
      "name": "3. Get Categories",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/tenant-admin/categories",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "categories"]
        }
      }
    },
    {
      "name": "4. Create Banner",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"imageId\": \"{{image_id}}\",\n  \"linkType\": \"product\",\n  \"linkId\": \"{{product_id}}\",\n  \"title\": \"Test Banner\",\n  \"displayOrder\": 1,\n  \"isActive\": true\n}"
        },
        "url": {
          "raw": "{{base_url}}/tenant-admin/banners",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "banners"]
        }
      }
    },
    {
      "name": "5. Get All Banners",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/tenant-admin/banners",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "banners"]
        }
      }
    },
    {
      "name": "6. Update Banner",
      "request": {
        "method": "PATCH",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"Updated Title\"\n}"
        },
        "url": {
          "raw": "{{base_url}}/tenant-admin/banners/{{banner_id}}",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "banners", "{{banner_id}}"]
        }
      }
    },
    {
      "name": "7. Toggle Active",
      "request": {
        "method": "PATCH",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/tenant-admin/banners/{{banner_id}}/toggle-active",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "banners", "{{banner_id}}", "toggle-active"]
        }
      }
    },
    {
      "name": "8. Delete Banner",
      "request": {
        "method": "DELETE",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/tenant-admin/banners/{{banner_id}}",
          "host": ["{{base_url}}"],
          "path": ["tenant-admin", "banners", "{{banner_id}}"]
        }
      }
    },
    {
      "name": "9. Get Active Banners (Public)",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/api/v1/store/banners?tenantId={{tenant_id}}",
          "host": ["{{base_url}}"],
          "path": ["api", "v1", "store", "banners"],
          "query": [
            {
              "key": "tenantId",
              "value": "{{tenant_id}}"
            }
          ]
        }
      }
    }
  ]
}
```

**Import into Postman:**
1. Copy JSON above
2. Postman → Import → Raw text
3. Paste and import
4. Set environment variables

---

## 5️⃣ JavaScript/Axios Examples

```javascript
// axios-examples.js
const axios = require('axios');

const BASE_URL = 'http://localhost:4100/api';
const JWT_TOKEN = 'your-jwt-token';

// Axios instance with auth
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${JWT_TOKEN}`
  }
});

// 1. Upload Image
async function uploadImage(filePath) {
  const FormData = require('form-data');
  const fs = require('fs');

  const formData = new FormData();
  formData.append('media', fs.createReadStream(filePath));

  const response = await api.post('/file/medias', formData, {
    headers: formData.getHeaders()
  });

  return response.data[0]._id; // imageId
}

// 2. Get Products
async function getProducts() {
  const response = await api.get('/tenant-admin/products');
  return response.data;
}

// 3. Create Banner
async function createBanner(imageId, productId) {
  const response = await api.post('/tenant-admin/banners', {
    imageId,
    linkType: 'product',
    linkId: productId,
    title: 'Test Banner',
    displayOrder: 1,
    isActive: true
  });

  return response.data;
}

// 4. Get All Banners
async function getBanners() {
  const response = await api.get('/tenant-admin/banners');
  return response.data;
}

// 5. Update Banner
async function updateBanner(bannerId, updates) {
  const response = await api.patch(`/tenant-admin/banners/${bannerId}`, updates);
  return response.data;
}

// 6. Toggle Active
async function toggleBanner(bannerId) {
  const response = await api.patch(`/tenant-admin/banners/${bannerId}/toggle-active`);
  return response.data;
}

// 7. Delete Banner
async function deleteBanner(bannerId) {
  const response = await api.delete(`/tenant-admin/banners/${bannerId}`);
  return response.data;
}

// Complete Flow Example
async function completeFlow() {
  try {
    // 1. Upload image
    const imageId = await uploadImage('./banner.jpg');
    console.log('Uploaded image:', imageId);

    // 2. Get products
    const products = await getProducts();
    const productId = products[0]._id;
    console.log('Selected product:', productId);

    // 3. Create banner
    const banner = await createBanner(imageId, productId);
    console.log('Created banner:', banner);

    // 4. Update banner
    const updated = await updateBanner(banner._id, { title: 'Updated Title' });
    console.log('Updated banner:', updated);

    // 5. Toggle active
    const toggled = await toggleBanner(banner._id);
    console.log('Toggled banner:', toggled);

    // 6. Get all banners
    const allBanners = await getBanners();
    console.log('All banners:', allBanners);

    // 7. Delete banner
    await deleteBanner(banner._id);
    console.log('Deleted banner');

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

// Run
completeFlow();
```

---

## 6️⃣ Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid banner ID",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Banner with ID 123 not found",
  "error": "Not Found"
}
```

---

## 7️⃣ Testing Checklist

- [ ] JWT token obtained
- [ ] Image uploaded successfully
- [ ] Products list fetched
- [ ] Categories list fetched
- [ ] Product banner created
- [ ] Category banner created
- [ ] All banners fetched
- [ ] Single banner fetched
- [ ] Banner updated
- [ ] Banner active toggled
- [ ] Banner reordered
- [ ] Banner deleted
- [ ] Public endpoint works (no auth)
- [ ] Error handling tested
- [ ] Invalid data rejected

---

## 8️⃣ Swagger Documentation

Access interactive API docs:
```
http://localhost:4100/api-docs
```

Try all endpoints directly from Swagger UI!
```
