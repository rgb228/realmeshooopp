// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Регистрация пользователя
exports.register = async(req, res) => {
    try {
        const { email, password, name, phone = '', address = '' } = req.body;

        // Валидация
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' });
        }

        // Проверяем, существует ли пользователь
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1', [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
        }

        // Хэшируем пароль
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Создаем пользователя
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, full_name, phone, address) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, full_name, phone, address, role, points, created_at`, [email, passwordHash, name, phone, address]
        );

        const user = result.rows[0];

        // Создаем JWT токен
        const token = jwt.sign({ userId: user.id, email: user.email, role: user.role },
            JWT_SECRET, { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Регистрация успешна',
            user: {
                id: user.id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                address: user.address,
                role: user.role,
                points: user.points
            },
            token
        });

    } catch (error) {
        console.error('Ошибка регистрации:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Вход пользователя
exports.login = async(req, res) => {
    try {
        const { email, password } = req.body;

        // Валидация
        if (!email || !password) {
            return res.status(400).json({ error: 'Email и пароль обязательны' });
        }

        // Ищем пользователя
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1', [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        const user = result.rows[0];

        // Проверяем пароль
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }

        // Создаем JWT токен
        const token = jwt.sign({ userId: user.id, email: user.email, role: user.role },
            JWT_SECRET, { expiresIn: '7d' }
        );

        // Получаем количество заказов пользователя
        const ordersResult = await pool.query(
            'SELECT COUNT(*) FROM orders WHERE user_id = $1', [user.id]
        );

        // Получаем количество товаров в корзине
        const cartResult = await pool.query(
            'SELECT SUM(quantity) as total FROM cart_items WHERE user_id = $1', [user.id]
        );

        res.json({
            message: 'Вход выполнен успешно',
            user: {
                id: user.id,
                email: user.email,
                name: user.full_name,
                phone: user.phone,
                address: user.address,
                role: user.role,
                points: user.points,
                orders: parseInt(ordersResult.rows[0].count) || 0,
                cartItems: parseInt(cartResult.rows[0].total) || 0,
                created_at: user.created_at
            },
            token
        });

    } catch (error) {
        console.error('Ошибка входа:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Получение профиля пользователя
exports.getProfile = async(req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            `SELECT id, email, full_name, phone, address, role, points, created_at 
       FROM users WHERE id = $1`, [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        const user = result.rows[0];

        // Получаем последние заказы
        const ordersResult = await pool.query(
            `SELECT id, order_number, total_amount, status, created_at 
       FROM orders WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 5`, [userId]
        );

        res.json({
            user: {
                ...user,
                recentOrders: ordersResult.rows
            }
        });

    } catch (error) {
        console.error('Ошибка получения профиля:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Обновление профиля
exports.updateProfile = async(req, res) => {
    try {
        const userId = req.user.userId;
        const { name, phone, address } = req.body;

        const result = await pool.query(
            `UPDATE users 
       SET full_name = COALESCE($1, full_name), 
           phone = COALESCE($2, phone), 
           address = COALESCE($3, address),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, email, full_name, phone, address, role, points, updated_at`, [name, phone, address, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        res.json({
            message: 'Профиль успешно обновлен',
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка обновления профиля:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Демо-авторизация (если БД не доступна)
exports.demoLogin = (req, res) => {
    const { email, password } = req.body;

    const demoUsers = [{
            id: 1,
            email: 'admin@realme.ru',
            name: 'Администратор',
            password: 'admin123',
            role: 'admin',
            phone: '+7 (999) 123-45-67',
            address: 'Москва, ул. Примерная, 123',
            points: 500,
            orders: 5,
            cartItems: 2
        },
        {
            id: 2,
            email: 'user@realme.ru',
            name: 'Пользователь',
            password: 'test123',
            role: 'user',
            phone: '+7 (999) 987-65-43',
            address: 'Санкт-Петербург, Невский проспект, 25',
            points: 150,
            orders: 3,
            cartItems: 1
        }
    ];

    const user = demoUsers.find(u => u.email === email);

    if (!user) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    if (user.password !== password) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const { password: _, ...userWithoutPassword } = user;
    const token = `demo_jwt_${Date.now()}_${user.id}`;

    res.json({
        message: 'Вход выполнен успешно (демо-режим)',
        user: userWithoutPassword,
        token,
        isDemo: true
    });
};