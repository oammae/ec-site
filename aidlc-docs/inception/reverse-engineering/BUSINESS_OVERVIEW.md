# EC Site - Business Overview

## Business Model
This is a **B2C E-Commerce Platform** that enables:
- **Customers**: Browse products by category, add items to cart, place orders, view order history
- **Administrators**: Manage product catalog (CRUD operations), manage categories, upload product images to S3

## Core Business Transactions

### 1. Product Browsing & Discovery
- **Actors**: Customers (anonymous or authenticated)
- **Flow**: 
  - View all products or filter by category
  - View product details (name, description, price, image, category)
  - Products are organized into 5 categories: 家電 (Electronics), 衣類 (Clothing), 食品 (Food), 書籍 (Books), スポーツ (Sports)

### 2. Shopping Cart Management
- **Actors**: Customers (identified by user_id)
- **Flow**:
  - Add products to cart (quantity-based)
  - Update cart item quantities
  - Remove items from cart
  - View cart with total price calculation
  - Cart is user-specific and persisted in database

### 3. Order Placement
- **Actors**: Customers (must have user_id)
- **Flow**:
  - Create order from cart items
  - Order captures: user_id, total_price, status (pending), order_items with unit_price
  - Cart is cleared after order creation
  - Order status: pending → (future: paid, shipped)

### 4. Order History & Tracking
- **Actors**: Customers
- **Flow**:
  - View all orders for authenticated user
  - View order details including items, quantities, unit prices
  - Track order status

### 5. Product Catalog Management (Admin)
- **Actors**: Administrators
- **Flow**:
  - Create/Read/Update/Delete products
  - Manage categories
  - Upload product images to S3 via presigned URLs
  - CloudFront CDN serves images

## Key Business Rules
1. **Cart Isolation**: Each user has one cart; cart items are user-specific
2. **Order Immutability**: Once created, orders capture unit prices (prevents price changes affecting past orders)
3. **Price Calculation**: Order total = sum of (product.price × quantity) at order time
4. **Image Storage**: Product images stored in S3, served via CloudFront
5. **Authentication**: AWS Cognito for user authentication; X-User-Id header for development

## Revenue Model
- Direct product sales (B2C)
- No subscription or commission model visible in current implementation

## User Personas
1. **Customer**: Browses products, manages cart, places orders, views history
2. **Administrator**: Manages product catalog and inventory
3. **Anonymous User**: Can browse products but cannot place orders
