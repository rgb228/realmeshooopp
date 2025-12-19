// controllers/orderController.js
const { pool } = require('../config/database');

// Создание заказа
exports.createOrder = async(req, res) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const userId = req.user.userId;
        const { items, shipping_address, payment_method = 'card' } = req.body;

        // Валидация
        if (!items || !Array.isArray(items) || items.length === 0) {
            throw new Error('Корзина пуста');
        }

        if (!shipping_address) {
            throw new Error('Адрес доставки обязателен');
        }

        // Рассчитываем общую сумму
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            // Получаем актуальную цену товара
            const productResult = await client.query(
                'SELECT price, name FROM products WHERE id = $1 AND is_active = true', [item.product_id]
            );

            if (productResult.rows.length === 0) {
                throw new Error(`Товар с ID ${item.product_id} не найден`);
            }

            const product = productResult.rows[0];
            const itemTotal = product.price * item.quantity;

            totalAmount += itemTotal;

            orderItems.push({
                product_id: item.product_id,
                product_name: product.name,
                quantity: item.quantity,
                unit_price: product.price,
                color: item.color || null,
                configuration: item.configuration || null,
                item_total: itemTotal
            });
        }

        // Генерируем номер заказа
        const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Создаем заказ
        const orderResult = await client.query(
            `INSERT INTO orders (order_number, user_id, total_amount, shipping_address, payment_method) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`, [orderNumber, userId, totalAmount, shipping_address, payment_method]
        );

        const order = orderResult.rows[0];

        // Добавляем товары в заказ
        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, color, configuration) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`, [order.id, item.product_id, item.product_name, item.quantity, item.unit_price, item.color, item.configuration]
            );
        }

        // Очищаем корзину пользователя
        await client.query(
            'DELETE FROM cart_items WHERE user_id = $1', [userId]
        );

        // Начисляем баллы (1 балл за каждые 100 рублей)
        const pointsEarned = Math.floor(totalAmount / 100);
        if (pointsEarned > 0) {
            await client.query(
                'UPDATE users SET points = points + $1 WHERE id = $2', [pointsEarned, userId]
            );
        }

        await client.query('COMMIT');

        res.status(201).json({
            message: 'Заказ успешно создан',
            order: {
                ...order,
                items: orderItems,
                points_earned: pointsEarned
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Ошибка создания заказа:', error);

        if (error.message.includes('Корзина пуста') || error.message.includes('Адрес доставки обязателен')) {
            res.status(400).json({ error: error.message });
        } else if (error.message.includes('не найден')) {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: 'Внутренняя ошибка сервера' });
        }
    } finally {
        client.release();
    }
};

// Получение истории заказов пользователя
exports.getUserOrders = async(req, res) => {
    try {
        const userId = req.user.userId;
        const { limit = 10, offset = 0 } = req.query;

        const result = await pool.query(
            `SELECT o.*, 
              (SELECT json_agg(json_build_object(
                'id', oi.id,
                'product_id', oi.product_id,
                'product_name', oi.product_name,
                'quantity', oi.quantity,
                'unit_price', oi.unit_price,
                'total', oi.quantity * oi.unit_price
              )) 
               FROM order_items oi 
               WHERE oi.order_id = o.id) as items
       FROM orders o 
       WHERE o.user_id = $1 
       ORDER BY o.created_at DESC 
       LIMIT $2 OFFSET $3`, [userId, parseInt(limit), parseInt(offset)]
        );

        // Получаем общее количество заказов
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM orders WHERE user_id = $1', [userId]
        );

        const totalCount = parseInt(countResult.rows[0].count);

        res.json({
            orders: result.rows,
            pagination: {
                total: totalCount,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: totalCount > (parseInt(offset) + parseInt(limit))
            }
        });

    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Получение заказа по ID
exports.getOrderById = async(req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const orderResult = await pool.query(
            `SELECT o.* FROM orders o 
       WHERE o.id = $1 AND o.user_id = $2`, [id, userId]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }

        const order = orderResult.rows[0];

        // Получаем товары заказа
        const itemsResult = await pool.query(
            `SELECT oi.*, p.main_image 
       FROM order_items oi 
       LEFT JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = $1`, [id]
        );

        order.items = itemsResult.rows;

        res.json(order);

    } catch (error) {
        console.error('Ошибка получения заказа:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Обновление статуса заказа (админ)
exports.updateOrderStatus = async(req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'processing', 'shipping', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Недопустимый статус заказа' });
        }

        const result = await pool.query(
            `UPDATE orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`, [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }

        res.json({
            message: 'Статус заказа обновлен',
            order: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка обновления статуса заказа:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Демо-заказы
exports.getDemoOrders = (req, res) => {
    const demoOrders = [{
            id: 1,
            order_number: 'ORD-20240115-001',
            user_id: 1,
            total_amount: 5999000,
            status: 'delivered',
            shipping_address: 'Москва, ул. Примерная, 123',
            payment_method: 'card',
            payment_status: 'paid',
            created_at: '2024-01-15T10:30:00.000Z',
            items: [{
                id: 1,
                product_id: 1,
                product_name: 'Realme 10 Pro+ 5G',
                quantity: 1,
                unit_price: 5999000,
                color: 'Ночное море',
                configuration: '8+256 ГБ',
                main_image: '/assets/foto/bannerimage.png'
            }]
        },
        {
            id: 2,
            order_number: 'ORD-20240110-002',
            user_id: 1,
            total_amount: 1898000,
            status: 'processing',
            shipping_address: 'Москва, ул. Примерная, 123',
            payment_method: 'cash',
            payment_status: 'pending',
            created_at: '2024-01-10T14:45:00.000Z',
            items: [{
                id: 2,
                product_id: 2,
                product_name: 'Realme C33',
                quantity: 1,
                unit_price: 1898000,
                color: 'Аква Блю',
                configuration: '4+64 ГБ',
                main_image: '/assets/foto/foto1.png'
            }]
        }
    ];

    res.json(demoOrders);
};