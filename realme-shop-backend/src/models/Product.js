const db = require('../config/database');

const Product = {
  getAll: async (limit = 10, offset = 0) => {
    const result = await db.query(
      `SELECT p.*, c.name as category_name, b.name as brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.is_active = true
       ORDER BY p.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  },

  getById: async (id) => {
    const result = await db.query(
      `SELECT p.*, c.name as category_name, b.name as brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE p.id = $1 AND p.is_active = true`,
      [id]
    );
    return result.rows[0];
  },

  getCount: async () => {
    const result = await db.query(
      'SELECT COUNT(*) FROM products WHERE is_active = true'
    );
    return parseInt(result.rows[0].count);
  },

  search: async (searchTerm, limit = 10) => {
    const result = await db.query(
      `SELECT p.*, c.name as category_name, b.name as brand_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN brands b ON p.brand_id = b.id
       WHERE (p.name ILIKE $1 OR p.description ILIKE $1) 
         AND p.is_active = true
       LIMIT $2`,
      [`%${searchTerm}%`, limit]
    );
    return result.rows;
  }
};

module.exports = Product;
