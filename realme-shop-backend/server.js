// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Подключение к PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'realme_shop',
    password: process.env.DB_PASSWORD || '1234',
    port: process.env.DB_PORT || 5432,
});

// Проверка подключения
pool.connect((err, client, done) => {
    if (err) {
        console.error('❌ Ошибка подключения к PostgreSQL:', err.message);
        console.log('⚠️  Работаем с демо-данными');
    } else {
        console.log('✅ Подключение к PostgreSQL установлено');
        done();
    }
});

// 📊 Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 📦 API для продуктов
app.get('/api/products', async(req, res) => {
    try {
        const { category, search, limit = 100, offset = 0 } = req.query;
        let query = 'SELECT * FROM products WHERE is_active = true';
        const params = [];
        let paramCount = 0;

        if (category) {
            paramCount++;
            query += ` AND category_id = $${paramCount}`;
            params.push(category);
        }

        if (search) {
            paramCount++;
            query += ` AND (name ILIKE $${paramCount} OR short_description ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }

        paramCount++;
        query += ` ORDER BY id LIMIT $${paramCount}`;
        params.push(parseInt(limit));

        paramCount++;
        query += ` OFFSET $${paramCount}`;
        params.push(parseInt(offset));

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error('Ошибка запроса продуктов:', err.message);
        // Демо-данные
        res.json([{
                id: 1,
                name: "Realme 10 Pro+ 5G",
                short_description: "Изогнутый дисплей, новое видение | 120Hz изогнутый дисплей | 108MP Pro Light камера",
                price: 5999000,
                compare_price: 6499000,
                main_image: "/assets/foto/bannerimage.png",
                category_id: "smartphone",
                discount: 8,
                rating: 4.5,
                is_active: true,
                created_at: new Date().toISOString()
            },
            {
                id: 2,
                name: "Realme C33",
                short_description: "Смартфон с большой батареей и надежной производительностью",
                price: 1898000,
                compare_price: 1999000,
                main_image: "/assets/foto/foto1.png",
                category_id: "smartphone",
                discount: 5,
                rating: 4.2,
                is_active: true,
                created_at: new Date().toISOString()
            },
            {
                id: 3,
                name: "Realme GT Neo 3",
                short_description: "Флагманский убийца с зарядкой 150W",
                price: 7999000,
                compare_price: 8499000,
                main_image: "/assets/foto/foto3.png",
                category_id: "smartphone",
                discount: 6,
                rating: 4.7,
                is_active: true,
                created_at: new Date().toISOString()
            },
            {
                id: 4,
                name: "Realme Smart TV 32\"",
                short_description: "Умный телевизор Android с четким изображением",
                price: 2499000,
                compare_price: 2799000,
                main_image: "/assets/foto/cateogoryimage2.png",
                category_id: "tv",
                discount: 11,
                rating: 4.3,
                is_active: true,
                created_at: new Date().toISOString()
            }
        ]);
    }
});

app.get('/api/products/:id', async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products WHERE id = $1 AND is_active = true', [req.params.id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Продукт не найден' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Ошибка запроса продукта:', err.message);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// 📁 API для категорий
app.get('/api/categories', async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error('Ошибка запроса категорий:', err.message);
        res.json([
            { id: 'smartphone', name: 'Смартфоны', icon: '/assets/foto/categoryimage1.png', description: 'Смартфоны Realme' },
            { id: 'tv', name: 'Телевизоры', icon: '/assets/foto/cateogoryimage2.png', description: 'Умные телевизоры' },
            { id: 'laptop', name: 'Ноутбуки', icon: '/assets/foto/cateogoryimage3.png', description: 'Ноутбуки и ультрабуки' },
            { id: 'accessories', name: 'Аксессуары', icon: '/assets/foto/categoryimage4.png', description: 'Аксессуары для устройств' }
        ]);
    }
});

// 👤 API для авторизации (демо-версия)
app.post('/api/auth/login', async(req, res) => {
    try {
        const { email, password } = req.body;

        // Демо-авторизация (в реальном приложении проверять в БД)
        const demoUsers = [
            { id: 1, email: 'admin@realme.ru', name: 'Администратор', role: 'admin' },
            { id: 2, email: 'user@realme.ru', name: 'Пользователь', role: 'user' }
        ];

        const user = demoUsers.find(u => u.email === email);

        if (!user) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        // Демо-пароль
        const demoPassword = email === 'admin@realme.ru' ? 'admin123' : 'test123';
        if (password !== demoPassword) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        // Демо-токен
        const token = `demo_jwt_${Date.now()}_${user.id}`;

        res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                phone: '+7 (999) 123-45-67',
                address: 'Москва, ул. Примерная, 123',
                points: user.role === 'admin' ? 500 : 150
            },
            token
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка авторизации' });
    }
});

app.post('/api/auth/register', async(req, res) => {
    try {
        const { email, password, name } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Все поля обязательны' });
        }

        // Демо-регистрация
        const demoUser = {
            id: Date.now(),
            email,
            name,
            role: 'user',
            phone: '',
            address: '',
            points: 50,
            created_at: new Date().toISOString()
        };

        const token = `demo_jwt_${Date.now()}_${demoUser.id}`;

        res.status(201).json({
            user: demoUser,
            token,
            message: 'Регистрация успешна'
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка регистрации' });
    }
});

// 📦 API для заказов (демо-версия)
app.post('/api/orders', async(req, res) => {
    try {
        const { items, total_amount, shipping_address } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Корзина пуста' });
        }

        // Демо-заказ
        const demoOrder = {
            id: Date.now(),
            order_number: `ORD-${Date.now()}`,
            user_id: 1, // Демо user_id
            total_amount: total_amount || items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            status: 'pending',
            shipping_address: shipping_address || 'Адрес не указан',
            items: items,
            created_at: new Date().toISOString()
        };

        res.status(201).json({
            order: demoOrder,
            message: 'Заказ успешно создан'
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка создания заказа' });
    }
});

app.get('/api/orders/user/:userId', async(req, res) => {
    try {
        // Демо-заказы
        const demoOrders = [{
                id: 1,
                order_number: 'ORD-001',
                user_id: parseInt(req.params.userId),
                total_amount: 5999000,
                status: 'delivered',
                shipping_address: 'Москва, ул. Примерная, 123',
                created_at: '2024-01-15T10:30:00Z'
            },
            {
                id: 2,
                order_number: 'ORD-002',
                user_id: parseInt(req.params.userId),
                total_amount: 1898000,
                status: 'processing',
                shipping_address: 'Москва, ул. Примерная, 123',
                created_at: '2024-01-10T14:45:00Z'
            }
        ];

        res.json(demoOrders);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка получения заказов' });
    }
});

// 🛒 API для корзины (демо-версия)
app.get('/api/cart', async(req, res) => {
    try {
        // Демо-корзина
        res.json([]);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка получения корзины' });
    }
});

// 👤 API для пользователей
app.put('/api/users/:id', async(req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        // Демо-обновление профиля
        const updatedUser = {
            id: parseInt(req.params.id),
            name: name || 'Пользователь',
            email: email || 'user@example.com',
            phone: phone || '',
            address: address || '',
            updated_at: new Date().toISOString()
        };

        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка обновления профиля' });
    }
});

// Старт сервера
app.listen(port, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${port}`);
    console.log('📊 API Endpoints:');
    console.log(`  GET  http://localhost:${port}/api/health`);
    console.log(`  GET  http://localhost:${port}/api/products`);
    console.log(`  GET  http://localhost:${port}/api/categories`);
    console.log(`  POST http://localhost:${port}/api/auth/login`);
    console.log(`  POST http://localhost:${port}/api/auth/register`);
    console.log(`  POST http://localhost:${port}/api/orders`);
    console.log(`  GET  http://localhost:${port}/api/orders/user/:userId`);
    console.log(`  PUT  http://localhost:${port}/api/users/:id`);
    console.log('\n⚡ Для работы с демо-данными используйте:');
    console.log('  Email: admin@realme.ru / Пароль: admin123');
    console.log('  Email: user@realme.ru / Пароль: test123');
});