// routes/categories.js
const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

// Получение всех категорий
router.get('/', async(req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM categories ORDER BY order_index, name'
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения категорий:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Получение категории по ID
router.get('/:id', async(req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM categories WHERE id = $1', [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }

        // Получаем продукты этой категории
        const productsResult = await pool.query(
            'SELECT COUNT(*) FROM products WHERE category_id = $1 AND is_active = true', [id]
        );

        const category = result.rows[0];
        category.product_count = parseInt(productsResult.rows[0].count);

        res.json(category);
    } catch (error) {
        console.error('Ошибка получения категории:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Создание категории (админ)
router.post('/', async(req, res) => {
    try {
        const { id, name, description, icon, order_index } = req.body;

        if (!id || !name) {
            return res.status(400).json({ error: 'ID и название категории обязательны' });
        }

        const result = await pool.query(
            `INSERT INTO categories (id, name, description, icon, order_index) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (id) DO UPDATE 
       SET name = EXCLUDED.name, 
           description = EXCLUDED.description,
           icon = EXCLUDED.icon,
           order_index = EXCLUDED.order_index
       RETURNING *`, [id, name, description || '', icon || '', order_index || 0]
        );

        res.status(201).json({
            message: 'Категория успешно сохранена',
            category: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка создания категории:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Удаление категории (админ)
router.delete('/:id', async(req, res) => {
    try {
        const { id } = req.params;

        // Проверяем, есть ли продукты в категории
        const productsResult = await pool.query(
            'SELECT COUNT(*) FROM products WHERE category_id = $1', [id]
        );

        if (parseInt(productsResult.rows[0].count) > 0) {
            return res.status(400).json({
                error: 'Невозможно удалить категорию, в ней есть товары'
            });
        }

        await pool.query('DELETE FROM categories WHERE id = $1', [id]);

        res.json({ message: 'Категория успешно удалена' });
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Демо-категории
router.get('/demo/list', (req, res) => {
    const demoCategories = [{
            id: 'smartphone',
            name: 'Смартфоны',
            description: 'Смартфоны Realme',
            icon: '/assets/foto/categoryimage1.png',
            order_index: 1,
            product_count: 3
        },
        {
            id: 'tv',
            name: 'Телевизоры',
            description: 'Умные телевизоры',
            icon: '/assets/foto/cateogoryimage2.png',
            order_index: 2,
            product_count: 1
        },
        {
            id: 'laptop',
            name: 'Ноутбуки',
            description: 'Ноутбуки и ультрабуки',
            icon: '/assets/foto/cateogoryimage3.png',
            order_index: 3,
            product_count: 0
        },
        {
            id: 'accessories',
            name: 'Аксессуары',
            description: 'Аксессуары для устройств',
            icon: '/assets/foto/categoryimage4.png',
            order_index: 4,
            product_count: 2
        }
    ];

    res.json(demoCategories);
});

module.exports = router;