// index.js - Точка входа сервера
const app = require('./app');
const { Pool } = require('pg');
const http = require('http');

// Конфигурация
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Подключение к PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'realme_shop',
    password: process.env.DB_PASSWORD || '1234',
    port: process.env.DB_PORT || 5432,
});

// Проверка подключения к БД
const checkDatabaseConnection = async() => {
    try {
        const client = await pool.connect();
        console.log('✅ PostgreSQL подключен успешно');

        // Создаем таблицы если их нет
        await createTables(client);

        client.release();
        return true;
    } catch (error) {
        console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
        console.log('⚠️  Работаем с демо-данными');
        return false;
    }
};

// Создание таблиц
const createTables = async(client) => {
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
        try {
            await client.query(tableQuery);
        } catch (error) {
            console.error('Ошибка создания таблицы:', error.message);
        }
    }

    // Вставляем демо-данные
    await seedDemoData(client);
};

// Наполнение демо-данными
const seedDemoData = async(client) => {
    try {
        // Проверяем, есть ли уже данные
        const categoriesCount = await client.query('SELECT COUNT(*) FROM categories');
        if (parseInt(categoriesCount.rows[0].count) === 0) {
            console.log('📥 Добавляем демо-данные...');

            // Категории
            await client.query(`
        INSERT INTO categories (id, name, description, icon, order_index) VALUES
        ('smartphone', 'Смартфоны', 'Смартфоны Realme', '/assets/foto/categoryimage1.png', 1),
        ('tv', 'Телевизоры', 'Умные телевизоры', '/assets/foto/cateogoryimage2.png', 2),
        ('laptop', 'Ноутбуки', 'Ноутбуки и ультрабуки', '/assets/foto/cateogoryimage3.png', 3),
        ('accessories', 'Аксессуары', 'Аксессуары для устройств', '/assets/foto/categoryimage4.png', 4)
        ON CONFLICT (id) DO NOTHING
      `);

            // Продукты
            await client.query(`
        INSERT INTO products (name, short_description, price, compare_price, main_image, category_id, discount, rating, stock, is_new, features) VALUES
        ('Realme 10 Pro+ 5G', 'Изогнутый дисплей, новое видение | 120Hz изогнутый дисплей | 108MP Pro Light камера', 5999000, 6499000, '/assets/foto/bannerimage.png', 'smartphone', 8, 4.5, 15, true, '{"Экран": "6.7\" AMOLED, 120Hz", "Процессор": "MediaTek Dimensity 1080", "Камера": "108MP + 8MP + 2MP", "Батарея": "5000mAh, 67W зарядка"}'),
        ('Realme C33', 'Смартфон с большой батареей и надежной производительностью', 1898000, 1999000, '/assets/foto/foto1.png', 'smartphone', 5, 4.2, 25, false, '{"Экран": "6.5\" IPS LCD, 90Hz", "Процессор": "Unisoc T612", "Камера": "50MP + 0.3MP", "Батарея": "5000mAh, 18W зарядка"}'),
        ('Realme GT Neo 3', 'Флагманский убийца с зарядкой 150W', 7999000, 8499000, '/assets/foto/foto3.png', 'smartphone', 6, 4.7, 10, true, '{"Экран": "6.7\" AMOLED, 120Hz", "Процессор": "MediaTek Dimensity 8100", "Камера": "50MP + 8MP + 2MP", "Батарея": "4500mAh, 150W зарядка"}'),
        ('Realme Smart TV 32"', 'Умный телевизор Android с четким изображением', 2499000, 2799000, '/assets/foto/cateogoryimage2.png', 'tv', 11, 4.3, 8, true, '{"Диагональ": "32 дюйма", "Разрешение": "HD Ready 1366x768", "Операционная система": "Android TV", "Звук": "Dolby Audio"}'),
        ('Realme Buds Air 3', 'Беспроводные наушники с шумоподавлением', 799000, 999000, '/assets/foto/categoryimage4.png', 'accessories', 20, 4.6, 30, true, '{"Тип": "TWS", "Шумоподавление": "Активное", "Аккумулятор": "30 часов работы", "Защита": "IPX5"}'),
        ('Realme Watch 3 Pro', 'Умные часы с AMOLED дисплеем', 1299000, 1499000, '/assets/foto/categoryimage4.png', 'accessories', 13, 4.5, 12, true, '{"Диагональ": "1.78\" AMOLED", "Датчики": "Сердцебиение, SpO2, акселерометр", "Аккумулятор": "7 дней работы", "Защита": "5ATM"}')
        ON CONFLICT DO NOTHING
      `);

            // Демо пользователи
            await client.query(`
        INSERT INTO users (email, password_hash, full_name, phone, address, role, points) VALUES
        ('admin@realme.ru', '$2a$10$YourHashedPasswordHere', 'Администратор', '+7 (999) 123-45-67', 'Москва, ул. Примерная, 123', 'admin', 500),
        ('user@realme.ru', '$2a$10$YourHashedPasswordHere', 'Пользователь', '+7 (999) 987-65-43', 'Санкт-Петербург, Невский проспект, 25', 'user', 150)
        ON CONFLICT (email) DO NOTHING
      `);

            console.log('✅ Демо-данные добавлены');
        }
    } catch (error) {
        console.error('Ошибка добавления демо-данных:', error.message);
    }
};

// Запуск сервера
const startServer = async() => {
    try {
        // Проверяем подключение к БД
        const dbConnected = await checkDatabaseConnection();

        // Создаем HTTP сервер
        const server = http.createServer(app);

        server.listen(PORT, HOST, () => {
            console.log(`🚀 Сервер запущен на http://${HOST}:${PORT}`);
            console.log('📊 API Endpoints:');
            console.log(`  GET  http://${HOST}:${PORT}/api/health`);
            console.log(`  GET  http://${HOST}:${PORT}/api/products`);
            console.log(`  GET  http://${HOST}:${PORT}/api/categories`);
            console.log(`  POST http://${HOST}:${PORT}/api/auth/login`);
            console.log(`  POST http://${HOST}:${PORT}/api/auth/register`);
            console.log('');
            console.log('⚡ Статус базы данных:', dbConnected ? '✅ Подключена' : '❌ Не подключена (демо-режим)');
            console.log('');
            console.log('👤 Демо-пользователи:');
            console.log('  Email: admin@realme.ru / Пароль: admin123');
            console.log('  Email: user@realme.ru  / Пароль: test123');
        });

        // Обработка ошибок сервера
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                console.error(`❌ Порт ${PORT} уже занят`);
                process.exit(1);
            } else {
                console.error('❌ Ошибка сервера:', error);
            }
        });

        // Graceful shutdown
        process.on('SIGTERM', () => {
            console.log('🛑 Получен SIGTERM, завершаем работу...');
            server.close(() => {
                console.log('✅ Сервер остановлен');
                pool.end();
                process.exit(0);
            });
        });

    } catch (error) {
        console.error('❌ Не удалось запустить сервер:', error);
        process.exit(1);
    }
};

// Запускаем сервер
startServer();

// Экспортируем для тестов
module.exports = { app, pool };