-- ================= PRODUCTS TABLE INDEXES =================

-- Fast search by name
CREATE INDEX IF NOT EXISTS idx_products_name
ON products (name);

-- Fast filtering by category
CREATE INDEX IF NOT EXISTS idx_products_category
ON products (category_id);

-- Fast sorting + filtering by price
CREATE INDEX IF NOT EXISTS idx_products_price
ON products (price);

-- Composite index for filters (VERY IMPORTANT)
CREATE INDEX IF NOT EXISTS idx_products_filter
ON products (category_id, price);

-- ================= ORDERS (future ready) =================

CREATE INDEX IF NOT EXISTS idx_orders_user_id
ON orders (user_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
ON orders (status);

-- ================= CART =================

CREATE INDEX IF NOT EXISTS idx_cart_user_id
ON cart (user_id);