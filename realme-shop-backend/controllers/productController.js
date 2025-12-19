// controllers/productController.js
const { pool } = require('../config/database');

// Получение всех продуктов
exports.getProducts = async(req, res) => {
        try {
            const {
                category,
                search,
                minPrice,
                maxPrice,
                sort = 'created_at',
                order = 'DESC',
                limit = 100,
                offset = 0
            } = req.query;

            let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = true
    `;

            const params = [];
            let paramCount = 0;

            // Фильтр по категории
            if (category) {
                paramCount++;
                query += ` AND p.category_id = $${paramCount}`;
                params.push(category);
            }

            // Поиск по названию и описанию
            if (search) {
                paramCount++;
                query += ` AND (p.name ILIKE $${paramCount} OR p.short_description ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
                params.push(`%${search}%`);
            }

            // Фильтр по цене
            if (minPrice) {
                paramCount++;
                query += ` AND p.price >= $${paramCount}`;
                params.push(parseFloat(minPrice));
            }

            if (maxPrice) {
                paramCount++;
                query += ` AND p.price <= $${paramCount}`;
                params.push(parseFloat(maxPrice));
            }

            // Сортировка
            const validSortFields = ['name', 'price', 'rating', 'created_at', 'discount'];
            const sortField = validSortFields.includes(sort) ? sort : 'created_at';
            const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

            query += ` ORDER BY p.${sortField} ${sortOrder}`;

            // Пагинация
            paramCount++;
            query += ` LIMIT $${paramCount}`;
            params.push(parseInt(limit));

            paramCount++;
            query += ` OFFSET $${paramCount}`;
            params.push(parseInt(offset));

            const result = await pool.query(query, params);

            // Получаем общее количество для пагинации
            const countQuery = `
      SELECT COUNT(*) 
      FROM products p 
      WHERE p.is_active = true
      ${category ? ` AND p.category_id = '${category}'` : ''}
      ${search ? ` AND (p.name ILIKE '%${search}%' OR p.short_description ILIKE '%${search}%')` : ''}
    `;
    
    const countResult = await pool.query(countQuery);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      products: result.rows,
      pagination: {
        total: totalCount,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: totalCount > (parseInt(offset) + parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Ошибка получения продуктов:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получение продукта по ID
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = $1 AND p.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    const product = result.rows[0];

    // Получаем похожие продукты
    const similarProducts = await pool.query(
      `SELECT id, name, price, main_image, discount, rating 
       FROM products 
       WHERE category_id = $1 AND id != $2 AND is_active = true 
       ORDER BY rating DESC 
       LIMIT 4`,
      [product.category_id, id]
    );

    res.json({
      ...product,
      similarProducts: similarProducts.rows
    });

  } catch (error) {
    console.error('Ошибка получения продукта:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Поиск продуктов
exports.searchProducts = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Поисковый запрос должен содержать минимум 2 символа' });
    }

    const result = await pool.query(
      `SELECT id, name, price, main_image, discount, rating, short_description 
       FROM products 
       WHERE (name ILIKE $1 OR short_description ILIKE $1 OR description ILIKE $1) 
         AND is_active = true 
       ORDER BY 
         CASE 
           WHEN name ILIKE $1 THEN 1 
           WHEN short_description ILIKE $1 THEN 2 
           ELSE 3 
         END,
         rating DESC 
       LIMIT $2`,
      [`%${q}%`, parseInt(limit)]
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Ошибка поиска продуктов:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получение популярных продуктов
exports.getPopularProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, price, main_image, discount, rating, short_description 
       FROM products 
       WHERE is_active = true AND best_seller = true 
       ORDER BY rating DESC 
       LIMIT 8`
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Ошибка получения популярных продуктов:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получение новинок
exports.getNewProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, price, main_image, discount, rating, short_description 
       FROM products 
       WHERE is_active = true AND is_new = true 
       ORDER BY created_at DESC 
       LIMIT 8`
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Ошибка получения новинок:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Создание продукта (админ)
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      short_description,
      description,
      price,
      compare_price,
      main_image,
      images,
      category_id,
      colors,
      configurations,
      features,
      specifications,
      discount,
      stock,
      brand,
      warranty,
      is_new,
      best_seller
    } = req.body;

    // Проверка обязательных полей
    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'Название, цена и категория обязательны' });
    }

    const result = await pool.query(
      `INSERT INTO products (
        name, short_description, description, price, compare_price, 
        main_image, images, category_id, colors, configurations, 
        features, specifications, discount, stock, brand, warranty, 
        is_new, best_seller
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *`,
      [
        name, short_description || '', description || '', 
        parseFloat(price), compare_price ? parseFloat(compare_price) : null,
        main_image || '', images || [], category_id,
        colors || [], configurations || [],
        features || {}, specifications || [],
        discount || 0, stock || 0, brand || '', warranty || '24 месяца',
        is_new || false, best_seller || false
      ]
    );

    res.status(201).json({
      message: 'Продукт успешно создан',
      product: result.rows[0]
    });

  } catch (error) {
    console.error('Ошибка создания продукта:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Обновление продукта (админ)
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Проверяем, существует ли продукт
    const existingProduct = await pool.query(
      'SELECT id FROM products WHERE id = $1',
      [id]
    );

    if (existingProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    // Строим динамический запрос для обновления
    const setClause = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      setClause.push(`${key} = $${paramCount}`);
      values.push(updates[key]);
      paramCount++;
    });

    // Добавляем updated_at
    setClause.push(`updated_at = CURRENT_TIMESTAMP`);
    
    values.push(id);

    const result = await pool.query(
      `UPDATE products 
       SET ${setClause.join(', ')} 
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    res.json({
      message: 'Продукт успешно обновлен',
      product: result.rows[0]
    });

  } catch (error) {
    console.error('Ошибка обновления продукта:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Удаление продукта (админ)
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем, существует ли продукт
    const existingProduct = await pool.query(
      'SELECT id FROM products WHERE id = $1',
      [id]
    );

    if (existingProduct.rows.length === 0) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    // Мягкое удаление (деактивация)
    await pool.query(
      'UPDATE products SET is_active = false WHERE id = $1',
      [id]
    );

    res.json({ message: 'Продукт успешно удален' });

  } catch (error) {
    console.error('Ошибка удаления продукта:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Демо-данные продуктов
exports.getDemoProducts = (req, res) => {
  const demoProducts = [
    {
      id: 1,
      name: "Realme 10 Pro+ 5G",
      short_description: "Изогнутый дисплей, новое видение | 120Hz изогнутый дисплей | 108MP Pro Light камера",
      description: "Флагманский смартфон Realme с изогнутым AMOLED дисплеем 120Hz, камерой 108MP и быстрой зарядкой 67W.",
      price: 5999000,
      compare_price: 6499000,
      main_image: "/assets/foto/bannerimage.png",
      images: ["/assets/foto/bannerimage.png", "/assets/foto/foto1.png"],
      category_id: "smartphone",
      colors: ["Ночное море", "Аква Блю", "Песочное золото"],
      configurations: ["8+128 ГБ", "8+256 ГБ"],
      features: {
        "Экран": "6.7\" AMOLED, 120Hz",
        "Процессор": "MediaTek Dimensity 1080",
        "Камера": "108MP + 8MP + 2MP",
        "Батарея": "5000mAh, 67W зарядка",
        "Память": "8/12 ГБ ОЗУ, 128/256 ГБ ПЗУ"
      },
      specifications: [
        "Разрешение экрана: 2412 × 1080",
        "Защита экрана: Corning Gorilla Glass 5",
        "Поддержка сетей: 5G, Wi-Fi 6"
      ],
      discount: 8,
      rating: 4.5,
      reviews_count: 128,
      stock: 15,
      brand: "Realme",
      warranty: "24 месяца",
      is_active: true,
      is_new: true,
      best_seller: true,
      created_at: "2024-01-15T10:30:00.000Z"
    },
    {
      id: 2,
      name: "Realme C33",
      short_description: "Смартфон с большой батареей и надежной производительностью",
      description: "Доступный смартфон с аккумулятором на 5000mAh, камерой 50MP и современным дизайном.",
      price: 1898000,
      compare_price: 1999000,
      main_image: "/assets/foto/foto1.png",
      images: ["/assets/foto/foto1.png"],
      category_id: "smartphone",
      colors: ["Ночное море", "Аква Блю"],
      configurations: ["3+32 ГБ", "4+64 ГБ"],
      features: {
        "Экран": "6.5\" IPS LCD, 90Hz",
        "Процессор": "Unisoc T612",
        "Камера": "50MP + 0.3MP",
        "Батарея": "5000mAh, 18W зарядка"
      },
      discount: 5,
      rating: 4.2,
      reviews_count: 89,
      stock: 25,
      brand: "Realme",
      warranty: "12 месяцев",
      is_active: true,
      is_new: false,
      best_seller: false,
      created_at: "2023-11-20T14:45:00.000Z"
    }
  ];

  res.json(demoProducts);
};