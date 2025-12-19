const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.getAll(limit, offset),
      Product.getCount()
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении товаров' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.getById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json({
      success: true,
      product
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении товара' });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Введите поисковый запрос' });
    }

    const products = await Product.search(q);
    res.json({
      success: true,
      products
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка поиска' });
  }
};
