const db = require('../config/database');
const bcrypt = require('bcryptjs');

const User = {
  findByEmail: async (email) => {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await db.query(
      'SELECT id, email, full_name, role FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  create: async (email, password, full_name) => {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const result = await db.query(
      `INSERT INTO users (email, password_hash, full_name) 
       VALUES ($1, $2, $3) 
       RETURNING id, email, full_name, role`,
      [email, passwordHash, full_name]
    );
    
    return result.rows[0];
  },

  comparePassword: async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
  }
};

module.exports = User;
