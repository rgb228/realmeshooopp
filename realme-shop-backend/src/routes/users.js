// routes/users.js
const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { protect, admin, checkOwnership } = require('../middleware/authMiddleware');

// Получение профиля пользователя
router.get('/:id', protect, checkOwnership('user'), async(req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT id, email, full_name, phone, address, role, points, created_at 
       FROM users WHERE id = $1`, [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения профиля:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Обновление профиля пользователя
router.put('/:id', protect, checkOwnership('user'), async(req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, address } = req.body;

        const result = await pool.query(
            `UPDATE users 
       SET full_name = COALESCE($1, full_name), 
           phone = COALESCE($2, phone), 
           address = COALESCE($3, address),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, email, full_name, phone, address, role, points, updated_at`, [name, phone, address, id]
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
});

// Получение статистики пользователя
router.get('/:id/stats', protect, checkOwnership('user'), async(req, res) => {
    try {
        const { id } = req.params;

        // Количество заказов
        const ordersResult = await pool.query(
            'SELECT COUNT(*) FROM orders WHERE user_id = $1', [id]
        );

        // Общая сумма заказов
        const totalSpentResult = await pool.query(
            'SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE user_id = $1', [id]
        );

        // Количество товаров в корзине
        const cartResult = await pool.query(
            'SELECT COALESCE(SUM(quantity), 0) as total FROM cart_items WHERE user_id = $1', [id]
        );

        // Последние заказы
        const recentOrdersResult = await pool.query(
            `SELECT id, order_number, total_amount, status, created_at 
       FROM orders WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 5`, [id]
        );

        res.json({
            orders_count: parseInt(ordersResult.rows[0].count),
            total_spent: parseFloat(totalSpentResult.rows[0].total),
            cart_items: parseInt(cartResult.rows[0].total),
            recent_orders: recentOrdersResult.rows
        });
    } catch (error) {
        console.error('Ошибка получения статистики:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Админ: получение всех пользователей
router.get('/', protect, admin, async(req, res) => {
            try {
                const { limit = 50, offset = 0, search = '' } = req.query;

                let query = `
      SELECT id, email, full_name, phone, address, role, points, created_at 
      FROM users 
      WHERE 1=1
    `;

                const params = [];
                let paramCount = 0;

                if (search) {
                    paramCount++;
                    query += ` AND (email ILIKE $${paramCount} OR full_name ILIKE $${paramCount})`;
                    params.push(`%${search}%`);
                }

                paramCount++;
                query += ` ORDER BY created_at DESC LIMIT $${paramCount}`;
                params.push(parseInt(limit));

                paramCount++;
                query += ` OFFSET $${paramCount}`;
                params.push(parseInt(offset));

                const result = await pool.query(query, params);

                // Общее количество
                const countQuery = `SELECT COUNT(*) FROM users ${search ? `WHERE email ILIKE '%${search}%' OR full_name ILIKE '%${search}%'` : ''}`;
    const countResult = await pool.query(countQuery);
    
    res.json({
      users: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(countResult.rows[0].count) > (parseInt(offset) + parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Админ: обновление пользователя
router.put('/:id/admin', protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, points } = req.body;
    
    const result = await pool.query(
      `UPDATE users 
       SET role = COALESCE($1, role), 
           points = COALESCE($2, points),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, email, full_name, phone, address, role, points, updated_at`,
      [role, points, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    res.json({
      message: 'Пользователь успешно обновлен',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

module.exports = router;