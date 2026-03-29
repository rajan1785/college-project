-- ShopZone E-Commerce Database Schema
-- MySQL 8.x

CREATE DATABASE IF NOT EXISTS shopzone_db;
USE shopzone_db;

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    role ENUM('CUSTOMER', 'ADMIN', 'SUPERADMIN') DEFAULT 'CUSTOMER',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) UNIQUE NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    parent_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(220) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    sale_price DECIMAL(10, 2),
    stock INT DEFAULT 0,
    category_id INT,
    image_url VARCHAR(500),
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================================
-- PRODUCT IMAGES
-- ============================================================
CREATE TABLE product_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================
-- CART ITEMS
-- ============================================================
CREATE TABLE cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    tax DECIMAL(10, 2) NOT NULL,
    shipping_cost DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING',
    shipping_address TEXT,
    shipping_city VARCHAR(100),
    shipping_state VARCHAR(100),
    shipping_zip VARCHAR(20),
    payment_method VARCHAR(50),
    payment_status ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    product_image VARCHAR(500),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================
-- WISHLIST
-- ============================================================
CREATE TABLE wishlist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================================
-- SITE SETTINGS
-- ============================================================
CREATE TABLE site_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_wishlist_user_id ON wishlist(user_id);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default superadmin user
-- NOTE: The password hash below is a placeholder for "admin123".
-- Regenerate with BCrypt before production use:
--   String hash = BCrypt.hashpw("admin123", BCrypt.gensalt());
INSERT INTO users (name, email, password_hash, role, is_active) VALUES
('Super Admin', 'admin@shopzone.com', '$2a$10$JpAJDEKOv4FMz5C3TrVovu3bg39dE84D8FQTCOMumf0WRYk2cgNoe', 'SUPERADMIN', TRUE);

-- Categories
INSERT INTO categories (name, slug, description, is_active) VALUES
('Electronics', 'electronics', 'Gadgets, devices, and electronic accessories', TRUE),
('Clothing', 'clothing', 'Men and women fashion, apparel, and accessories', TRUE),
('Books', 'books', 'Fiction, non-fiction, academic, and more', TRUE),
('Home & Kitchen', 'home-kitchen', 'Appliances, decor, cookware, and home essentials', TRUE),
('Sports', 'sports', 'Sports equipment, fitness gear, and outdoor accessories', TRUE);

-- Products: Electronics (category_id = 1)
INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) VALUES
('Wireless Bluetooth Headphones', 'wireless-bluetooth-headphones', 'Premium over-ear wireless headphones with active noise cancellation, 30-hour battery life, and deep bass.', 2999.00, 2499.00, 50, 1, '/images/products/headphones.jpg', TRUE, TRUE),
('Smartphone 128GB - Midnight Black', 'smartphone-128gb-midnight-black', 'Latest 6.5-inch AMOLED display smartphone with 128GB storage, 48MP camera, and 5000mAh battery.', 15999.00, 13999.00, 30, 1, '/images/products/smartphone.jpg', TRUE, TRUE),
('USB-C Fast Charging Power Bank 20000mAh', 'usb-c-power-bank-20000mah', 'Portable 20000mAh power bank with USB-C fast charging, dual output ports, and LED indicator.', 1299.00, NULL, 100, 1, '/images/products/powerbank.jpg', FALSE, TRUE);

-- Products: Clothing (category_id = 2)
INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) VALUES
('Men Slim Fit Cotton Casual Shirt', 'men-slim-fit-cotton-casual-shirt', 'Comfortable slim-fit casual shirt made from 100% premium cotton. Available in multiple colors.', 899.00, 699.00, 200, 2, '/images/products/shirt.jpg', TRUE, TRUE),
('Women Kurti - Floral Print', 'women-kurti-floral-print', 'Elegant A-line floral print kurti in pure cotton with 3/4 sleeves, perfect for casual and festive occasions.', 649.00, 499.00, 150, 2, '/images/products/kurti.jpg', FALSE, TRUE),
('Unisex Running Sneakers', 'unisex-running-sneakers', 'Lightweight breathable mesh running sneakers with memory foam insole and anti-slip rubber sole.', 1999.00, 1599.00, 80, 2, '/images/products/sneakers.jpg', FALSE, TRUE);

-- Products: Books (category_id = 3)
INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) VALUES
('The Pragmatic Programmer', 'the-pragmatic-programmer', 'Classic software development book covering best practices, career tips, and practical approaches to coding.', 599.00, NULL, 60, 3, '/images/products/pragmatic-programmer.jpg', TRUE, TRUE),
('Atomic Habits by James Clear', 'atomic-habits-james-clear', 'An easy and proven way to build good habits and break bad ones. International bestseller.', 350.00, 299.00, 120, 3, '/images/products/atomic-habits.jpg', FALSE, TRUE);

-- Products: Home & Kitchen (category_id = 4)
INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) VALUES
('Stainless Steel Pressure Cooker 5L', 'stainless-steel-pressure-cooker-5l', 'Heavy-duty 5-litre stainless steel pressure cooker with safety valve and ergonomic handles.', 1899.00, 1499.00, 40, 4, '/images/products/pressure-cooker.jpg', FALSE, TRUE),
('Non-Stick Cookware Set (5 Pieces)', 'non-stick-cookware-set-5-pieces', 'Premium 5-piece non-stick cookware set including fry pan, kadai, tawa, saucepan, and dosa tawa.', 2499.00, 1999.00, 35, 4, '/images/products/cookware-set.jpg', TRUE, TRUE),
('Automatic Electric Kettle 1.5L', 'automatic-electric-kettle-1-5l', 'Fast boil 1500W electric kettle with auto shut-off, boil-dry protection, and stainless steel body.', 799.00, NULL, 70, 4, '/images/products/electric-kettle.jpg', FALSE, TRUE);

-- Products: Sports (category_id = 5)
INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) VALUES
('Yoga Mat 6mm - Anti Slip', 'yoga-mat-6mm-anti-slip', 'Eco-friendly 6mm thick yoga mat with anti-slip texture, moisture resistant, and carrying strap included.', 499.00, 399.00, 90, 5, '/images/products/yoga-mat.jpg', FALSE, TRUE),
('Adjustable Dumbbell Set 20kg', 'adjustable-dumbbell-set-20kg', 'Cast iron adjustable dumbbell set with 20kg total weight, chrome-plated bars, and spin-lock collars.', 2299.00, 1999.00, 25, 5, '/images/products/dumbbell-set.jpg', TRUE, TRUE);

-- Site Settings
INSERT INTO site_settings (setting_key, setting_value) VALUES
('site_name', 'ShopZone'),
('site_tagline', 'Your One-Stop Online Shop'),
('currency', 'INR'),
('tax_rate', '18'),
('shipping_flat_rate', '49'),
('min_free_shipping', '499');
