-- 1. Пользователи
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'customer'
);

-- 2. Категории
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE
);

-- 3. Бренды
CREATE TABLE IF NOT EXISTS brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE
);

-- 4. Товары
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT,
    category_id INTEGER REFERENCES categories(id),
    brand_id INTEGER REFERENCES brands(id),
    stock_quantity INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Добавляем тестовые данные

-- Категории
INSERT INTO categories (name, slug) VALUES 
('Смартфоны', 'smartphones'),
('Наушники', 'headphones'),
('Планшеты', 'tablets'),
('Умные часы', 'smart-watches')
ON CONFLICT (slug) DO NOTHING;

-- Бренды
INSERT INTO brands (name, slug) VALUES 
('realme', 'realme'),
('Apple', 'apple'),
('Samsung', 'samsung'),
('Xiaomi', 'xiaomi')
ON CONFLICT (slug) DO NOTHING;

-- Товары
INSERT INTO products (name, price, description, category_id, brand_id, stock_quantity) VALUES
('realme GT 5', 59999, 'Флагманский смартфон с зарядкой 240W', 1, 1, 25),
('realme Buds Air 5 Pro', 8999, 'Наушники с шумоподавлением', 2, 1, 100),
('iPhone 15 Pro', 99999, 'Смартфон Apple', 1, 2, 10),
('Samsung Galaxy S24', 79999, 'Флагман Samsung', 1, 3, 15),
('Xiaomi 14 Pro', 69999, 'Смартфон с камерой Leica', 1, 4, 20),
('realme Pad 2', 29999, '11-дюймовый планшет', 3, 1, 8)
ON CONFLICT DO NOTHING;

-- Пользователь (админ)
INSERT INTO users (email, password_hash, full_name, role) VALUES 
('admin@realmestore.ru', '\\\', 'Администратор', 'admin')
ON CONFLICT (email) DO NOTHING;

SELECT '✅ Все таблицы созданы!' as message;
