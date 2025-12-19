const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'mydatabase',
    user: 'admin',
    password: 'admin123'
});

console.log('🔄 Пробую подключиться к PostgreSQL...');

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Ошибка подключения:', err.message);
        console.log('\n🔍 Проверь:');
        console.log('1. Пароль в .env: admin123');
        console.log('2. Контейнер запущен');
        console.log('3. Пользователь "admin" существует');

        // Покажи полную ошибку
        console.log('\n📋 Полная ошибка:');
        console.log(err);
    } else {
        console.log('✅ Подключение успешно!');
        console.log('Время сервера:', res.rows[0].now);
    }

    pool.end();
});