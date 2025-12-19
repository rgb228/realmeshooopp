const { Client } = require('pg');

async function test() {
  console.log('🔧 Тестирую подключение...');
  
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'mydatabase',
    user: 'admin',
    password: 'admin123'
  });

  try {
    await client.connect();
    console.log('✅ Подключение успешно!');
    
    const res = await client.query('SELECT current_user, current_database()');
    console.log('👤 Пользователь:', res.rows[0].current_user);
    console.log('🗄️  База данных:', res.rows[0].current_database);
    
    const time = await client.query('SELECT NOW()');
    console.log('🕒 Время сервера:', time.rows[0].now);
    
    console.log('🎉 PostgreSQL готов к работе!');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.log('\n💡 Попробуй:');
    console.log('1. Изменить пароль: ALTER USER admin WITH PASSWORD \"newpass\";');
    console.log('2. Или убрать пароль из .env файла');
  } finally {
    await client.end();
  }
}

test();
