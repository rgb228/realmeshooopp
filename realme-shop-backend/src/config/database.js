// config/database.js
const { Pool } = require('pg');

// Конфигурация подключения к PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'realme_shop',
    password: process.env.DB_PASSWORD || '1234',
    port: process.env.DB_PORT || 5432,
    max: 20, // максимальное количество клиентов в пуле
    idleTimeoutMillis: 30000, // время бездействия перед закрытием соединения
    connectionTimeoutMillis: 2000, // время ожидания подключения
});

// Обработка событий пула
pool.on('connect', () => {
    console.log('✅ Новое подключение к PostgreSQL');
});

pool.on('error', (err) => {
    console.error('❌ Ошибка подключения к PostgreSQL:', err.message);
});

// Функция для проверки подключения
pool.checkConnection = async() => {
    try {
        const client = await pool.connect();
        await client.query('SELECT NOW()');
        client.release();
        return true;
    } catch (error) {
        console.error('❌ Ошибка проверки подключения к БД:', error.message);
        return false;
    }
};

// Функция для выполнения запросов с обработкой ошибок
pool.safeQuery = async(text, params) => {
    try {
        const result = await pool.query(text, params);
        return result;
    } catch (error) {
        console.error('❌ Ошибка выполнения запроса:', error.message);
        console.error('Запрос:', text);
        console.error('Параметры:', params);
        throw error;
    }
};

// Функция для инициализации базы данных
pool.initializeDatabase = async() => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Создаем таблицы если их нет
        const tables = [
            // Таблица пользователей
            `CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        phone VARCHAR(50),
        address TEXT,
        role VARCHAR(50) DEFAULT 'user',
        points INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Таблица категорий
            `CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        icon VARCHAR(255),
        order_index INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Таблица продуктов
            `CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        short_description TEXT,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        compare_price DECIMAL(10, 2),
        main_image VARCHAR(255),
        images TEXT[],
        category_id VARCHAR(50) REFERENCES categories(id),
        colors VARCHAR(255)[],
        configurations VARCHAR(255)[],
        features JSONB,
        specifications TEXT[],
        discount INTEGER DEFAULT 0,
        rating DECIMAL(3, 2) DEFAULT 0,
        reviews_count INTEGER DEFAULT 0,
        stock INTEGER DEFAULT 0,
        brand VARCHAR(100),
        warranty VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        is_new BOOLEAN DEFAULT false,
        best_seller BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Таблица заказов
            `CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_number VARCHAR(50) UNIQUE NOT NULL,
        user_id INTEGER REFERENCES users(id),
        total_amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        shipping_address TEXT,
        payment_method VARCHAR(50),
        payment_status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Таблица позиций заказа
            `CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id),
        product_id INTEGER REFERENCES products(id),
        product_name VARCHAR(255),
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        color VARCHAR(100),
        configuration VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Таблица корзины
            `CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product_id INTEGER REFERENCES products(id),
        quantity INTEGER DEFAULT 1,
        color VARCHAR(100),
        configuration VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, product_id, color, configuration)
      )`
        ];

        for (const tableQuery of tables) {
            await client.query(tableQuery);
        }

        await client.query('COMMIT');
        console.log('✅ База данных инициализирована');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Ошибка инициализации базы данных:', error.message);
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { pool };