// routes/cart.js
const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { protect } = require('../middleware/authMiddleware');

// Получение корзины пользователя
router.get('/', protect, async(req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            `SELECT ci.*, p.name, p.price, p.main_image, p.stock, p.discount, 
              (p.price * ci.quantity) as total
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1 AND p.is_active = true
       ORDER BY ci.created_at DESC`, [userId]
        );

        // Рассчитываем общую сумму
        let cartTotal = 0;
        let itemsCount = 0;

        const cartItems = result.rows.map(item => {
            cartTotal += parseFloat(item.total);
            itemsCount += item.quantity;
            return item;
        });

        res.json({
            items: cartItems,
            summary: {
                total: cartTotal,
                items_count: itemsCount,
                shipping: cartTotal > 500000 ? 0 : 50000,
                discount: 0,
                final_total: cartTotal + (cartTotal > 500000 ? 0 : 50000)
            }
        });

    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Добавление товара в корзину
router.post('/', protect, async(req, res) => {
    try {
        const userId = req.user.userId;
        const { product_id, quantity = 1, color = null, configuration = null } = req.body;

        // Проверяем, существует ли товар
        const productResult = await pool.query(
            'SELECT id, stock FROM products WHERE id = $1 AND is_active = true', [product_id]
        );

        if (productResult.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }

        const product = productResult.rows[0];

        // Проверяем наличие на складе
        if (product.stock < quantity) {
            return res.status(400).json({
                error: `Недостаточно товара на складе. Доступно: ${product.stock} шт.`
            });
        }

        // Проверяем, есть ли уже такой товар в корзине
        const existingItem = await pool.query(
            `SELECT id, quantity FROM cart_items 
       WHERE user_id = $1 AND product_id = $2 AND color = $3 AND configuration = $4`, [userId, product_id, color, configuration]
        );

        if (existingItem.rows.length > 0) {
            // Обновляем количество
            const newQuantity = existingItem.rows[0].quantity + quantity;

            await pool.query(
                'UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newQuantity, existingItem.rows[0].id]
            );

            res.json({
                message: 'Количество товара в корзине обновлено',
                quantity: newQuantity
            });
        } else {
            // Добавляем новый товар
            await pool.query(
                `INSERT INTO cart_items (user_id, product_id, quantity, color, configuration) 
         VALUES ($1, $2, $3, $4, $5)`, [userId, product_id, quantity, color, configuration]
            );

            res.status(201).json({
                message: 'Товар добавлен в корзину'
            });
        }

    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Обновление количества товара в корзине
router.put('/:id', protect, async(req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        const userId = req.user.userId;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ error: 'Количество должно быть не менее 1' });
        }

        // Проверяем, принадлежит ли элемент корзины пользователю
        const itemResult = await pool.query(
            `SELECT ci.*, p.stock FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.id = $1 AND ci.user_id = $2`, [id, userId]
        );

        if (itemResult.rows.length === 0) {
            return res.status(404).json({ error: 'Элемент корзины не найден' });
        }

        const item = itemResult.rows[0];

        // Проверяем наличие на складе
        if (item.stock < quantity) {
            return res.status(400).json({
                error: `Недостаточно товара на складе. Доступно: ${item.stock} шт.`
            });
        }

        await pool.query(
            'UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [quantity, id]
        );

        res.json({
            message: 'Количество обновлено',
            quantity
        });

    } catch (error) {
        console.error('Ошибка обновления корзины:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Удаление товара из корзины
router.delete('/:id', protect, async(req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        // Проверяем, принадлежит ли элемент корзины пользователю
        const result = await pool.query(
            'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Элемент корзины не найден' });
        }

        res.json({ message: 'Товар удален из корзины' });

    } catch (error) {
        console.error('Ошибка удаления из корзины:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Очистка корзины
router.delete('/', protect, async(req, res) => {
    try {
        const userId = req.user.userId;

        await pool.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

        res.json({ message: 'Корзина очищена' });

    } catch (error) {
        console.error('Ошибка очистки корзины:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Демо-корзина
router.get('/demo', (req, res) => {
    const demoCart = {
        items: [{
                id: 1,
                product_id: 1,
                name: 'Realme 10 Pro+ 5G',
                price: 5999000,
                quantity: 1,
                color: 'Ночное море',
                configuration: '8+256 ГБ',
                main_image: '/assets/foto/bannerimage.png',
                stock: 15,
                discount: 8,
                total: 5999000
            },
            {
                id: 2,
                product_id: 2,
                name: 'Realme C33',
                price: 1898000,
                quantity: 2,
                color: 'Аква Блю',
                configuration: '4+64 ГБ',
                main_image: '/assets/foto/foto1.png',
                stock: 25,
                discount: 5,
                total: 3796000
            }
        ],
        summary: {
            total: 9795000,
            items_count: 3,
            shipping: 0,
            discount: 0,
            final_total: 9795000
        }
    };

    res.json(demoCart);
});

module.exports = router;