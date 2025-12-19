const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Подключение к БД
const db = require('./src/config/database');
console.log('🚀 База данных подключена');

// Тестовый маршрут
app.get('/', (req, res) => {
  res.json({ message: 'Realme Shop API работает!' });
});

// Импорт роутов
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');

// Использование роутов
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Запуск сервера
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на порту ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
});
