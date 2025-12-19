import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api, { getProductById } from "../services/api";
import { Star, ShoppingCart, ArrowBack, Favorite, LocalShipping, CheckCircle, Shield } from "@mui/icons-material";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedConfig, setSelectedConfig] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [serverStatus, setServerStatus] = useState('checking');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`Загружаем товар #${id} с API...`);
        
        // Проверяем статус сервера
        try {
          await api.get('/health');
          setServerStatus('online');
        } catch {
          setServerStatus('offline');
        }
        
        // Загружаем продукт
        const response = await getProductById(id);
        console.log("Товар получен:", response.data);
        
        setProduct(response.data);
        
        // Устанавливаем значения по умолчанию
        if (response.data.colors && response.data.colors.length > 0) {
          setSelectedColor(response.data.colors[0]);
        }
        if (response.data.configurations && response.data.configurations.length > 0) {
          setSelectedConfig(response.data.configurations[0]);
        }
        
        // Загружаем похожие товары
        loadRelatedProducts(response.data.category_id);
        
      } catch (err) {
        console.error("Ошибка загрузки товара:", err);
        setError("Не удалось загрузить товар. Используем демо-данные.");
        setServerStatus('offline');
        
        // Демо-данные
        loadDemoProduct();
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
    
    // Проверяем, есть ли товар в избранном
    if (user) {
      const wishlist = JSON.parse(localStorage.getItem('realme_wishlist') || '[]');
      setInWishlist(wishlist.includes(parseInt(id)));
    }
  }, [id, user]);

  const loadDemoProduct = () => {
    const demoProducts = {
      1: {
        id: 1,
        name: "Realme 10 Pro+ 5G",
        short_description: "Изогнутый дисплей, новое видение | 120Hz изогнутый дисплей | 108MP Pro Light камера",
        description: "Флагманский смартфон Realme с изогнутым AMOLED дисплеем 120Hz, камерой 108MP и быстрой зарядкой 67W. Идеальное сочетание стиля и производительности.",
        price: 5999000,
        compare_price: 6499000,
        main_image: "/assets/foto/bannerimage.png",
        images: [
          "/assets/foto/bannerimage.png",
          "/assets/foto/foto1.png",
          "/assets/foto/foto3.png"
        ],
        category_id: "smartphone",
        colors: ["Ночное море", "Аква Блю", "Песочное золото"],
        configurations: ["8+128 ГБ", "8+256 ГБ", "12+256 ГБ"],
        features: {
          "Экран": "6.7\" AMOLED, 120Hz",
          "Процессор": "MediaTek Dimensity 1080",
          "Камера": "108MP + 8MP + 2MP",
          "Батарея": "5000mAh, 67W зарядка",
          "Память": "8/12 ГБ ОЗУ, 128/256 ГБ ПЗУ",
          "ОС": "Realme UI 4.0 на Android 13"
        },
        specifications: [
          "Разрешение экрана: 2412 × 1080",
          "Защита экрана: Corning Gorilla Glass 5",
          "Поддержка сетей: 5G, Wi-Fi 6",
          "Беспроводные технологии: Bluetooth 5.3, NFC",
          "Датчики: Отпечаток пальца в экране, акселерометр, гироскоп"
        ],
        discount: 8,
        rating: 4.5,
        reviews_count: 128,
        stock: 15,
        brand: "Realme",
        warranty: "24 месяца",
        is_new: true,
        created_at: "2024-01-15T10:30:00Z"
      },
      2: {
        id: 2,
        name: "Realme C33",
        short_description: "Смартфон с большой батареей и надежной производительностью",
        description: "Доступный смартфон с аккумулятором на 5000mAh, камерой 50MP и современным дизайном. Идеальный выбор для повседневного использования.",
        price: 1898000,
        compare_price: 1999000,
        main_image: "/assets/foto/foto1.png",
        images: [
          "/assets/foto/foto1.png"
        ],
        category_id: "smartphone",
        colors: ["Ночное море", "Аква Блю", "Песочное золото"],
        configurations: ["3+32 ГБ", "4+64 ГБ", "4+128 ГБ"],
        features: {
          "Экран": "6.5\" IPS LCD, 90Hz",
          "Процессор": "Unisoc T612",
          "Камера": "50MP + 0.3MP",
          "Батарея": "5000mAh, 18W зарядка",
          "Память": "3/4 ГБ ОЗУ, 32/64/128 ГБ ПЗУ",
          "ОС": "Realme UI Go Edition на Android 13"
        },
        discount: 5,
        rating: 4.2,
        reviews_count: 89,
        stock: 25,
        brand: "Realme",
        warranty: "12 месяцев",
        is_new: false,
        created_at: "2023-11-20T14:45:00Z"
      }
    };
    
    if (demoProducts[id]) {
      setProduct(demoProducts[id]);
      if (demoProducts[id].colors && demoProducts[id].colors.length > 0) {
        setSelectedColor(demoProducts[id].colors[0]);
      }
      if (demoProducts[id].configurations && demoProducts[id].configurations.length > 0) {
        setSelectedConfig(demoProducts[id].configurations[0]);
      }
      loadDemoRelatedProducts(demoProducts[id].category_id);
    }
  };

  const loadRelatedProducts = async (categoryId) => {
    try {
      const response = await api.get('/products', {
        params: { category: categoryId, limit: 4 }
      });
      setRelatedProducts(response.data.filter(p => p.id !== parseInt(id)));
    } catch (err) {
      console.error("Ошибка загрузки похожих товаров:", err);
      loadDemoRelatedProducts(categoryId);
    }
  };

  const loadDemoRelatedProducts = (categoryId) => {
    const demoProducts = [
      {
        id: 3,
        name: "Realme GT Neo 3",
        short_description: "Флагманский убийца с зарядкой 150W",
        price: 7999000,
        compare_price: 8499000,
        main_image: "/assets/foto/foto3.png",
        category_id: "smartphone",
        discount: 6,
        rating: 4.7
      },
      {
        id: 5,
        name: "Realme GT 2 Pro",
        short_description: "Флагманский смартфон с дисплеем LTPO 2.0",
        price: 8999000,
        compare_price: 9999000,
        main_image: "/assets/foto/foto1.png",
        category_id: "smartphone",
        discount: 10,
        rating: 4.8
      }
    ];
    
    setRelatedProducts(demoProducts.filter(p => p.category_id === categoryId && p.id !== parseInt(id)));
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star 
          key={i} 
          style={{ 
            color: i < Math.floor(rating) ? "#ffd700" : "#ddd",
            fontSize: 20 
          }} 
        />
      );
    }
    return stars;
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart({
        ...product,
        image: product.main_image || product.image,
        category: product.category_id || product.category,
        color: selectedColor,
        configuration: selectedConfig
      }, quantity);
      
      // Анимация добавления в корзину
      const cartBtn = document.querySelector('.cart-animation');
      if (cartBtn) {
        cartBtn.classList.add('cart-animate');
        setTimeout(() => cartBtn.classList.remove('cart-animate'), 1000);
      }
      
      alert(`"${product.name}" добавлен в корзину!`);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/cart");
  };

  const handleWishlistToggle = () => {
    if (!user) {
      alert("Войдите в систему, чтобы добавить товар в избранное");
      navigate("/login");
      return;
    }
    
    const wishlist = JSON.parse(localStorage.getItem('realme_wishlist') || '[]');
    const productId = parseInt(id);
    
    if (inWishlist) {
      const newWishlist = wishlist.filter(id => id !== productId);
      localStorage.setItem('realme_wishlist', JSON.stringify(newWishlist));
      setInWishlist(false);
      alert("Товар удален из избранного");
    } else {
      wishlist.push(productId);
      localStorage.setItem('realme_wishlist', JSON.stringify(wishlist));
      setInWishlist(true);
      alert("Товар добавлен в избранное!");
    }
  };

  const formatPrice = (price) => {
    if (!price) return "Цена не указана";
    return `${price.toLocaleString('ru-RU')} ₽`;
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/400x400?text=Нет+изображения";
    return imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  };

  const calculateMonthlyPayment = () => {
    if (!product || !product.price) return "0 ₽";
    const monthly = product.price / 12;
    return `${Math.round(monthly).toLocaleString('ru-RU')} ₽/мес`;
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Загрузка...</span>
        </div>
        <p className="mt-3">Загружаем детали товара...</p>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          <h4>Внимание!</h4>
          <p>{error}</p>
          <p>Убедитесь, что сервер запущен командой: <code>node server.js</code> в папке realme-shop-backend</p>
          <div className="d-flex gap-2 mt-3">
            <button 
              onClick={() => navigate(-1)}
              className="btn btn-outline-secondary"
            >
              <ArrowBack /> Назад
            </button>
            <button 
              onClick={loadDemoProduct}
              className="btn btn-primary"
            >
              Показать демо-данные
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h4>Товар не найден</h4>
        <p>Товар с ID #{id} отсутствует в базе данных.</p>
        <div className="d-flex justify-content-center gap-3 mt-4">
          <button 
            onClick={() => navigate(-1)}
            className="btn btn-outline-secondary"
          >
            <ArrowBack /> Назад
          </button>
          <button 
            onClick={() => navigate("/catalog")}
            className="btn btn-primary"
          >
            Посмотреть каталог
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Статус сервера */}
      {serverStatus === 'offline' && (
        <div className="alert alert-info mb-4">
          <i className="bi bi-info-circle me-2"></i>
          <strong>Демо-режим:</strong> Показываем демо-данные. Для полной функциональности запустите сервер.
        </div>
      )}

      {/* Хлебные крошки */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <button 
              onClick={() => navigate(-1)}
              className="btn btn-link p-0 text-decoration-none"
            >
              <ArrowBack /> Назад
            </button>
          </li>
          <li className="breadcrumb-item">
            <button 
              onClick={() => navigate("/catalog")}
              className="btn btn-link p-0 text-decoration-none"
            >
              Каталог
            </button>
          </li>
          <li className="breadcrumb-item">
            <button 
              onClick={() => navigate(`/catalog?category=${product.category_id}`)}
              className="btn btn-link p-0 text-decoration-none"
            >
              {product.category_id === 'smartphone' ? 'Смартфоны' :
               product.category_id === 'tv' ? 'Телевизоры' :
               product.category_id === 'laptop' ? 'Ноутбуки' : 'Аксессуары'}
            </button>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row">
        {/* Изображения товара */}
        <div className="col-lg-6 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3">
              <div className="main-image-container text-center mb-3">
                <img 
                  src={getImageUrl(product.main_image || product.image)} 
                  alt={product.name}
                  className="img-fluid rounded"
                  style={{ maxHeight: "400px", objectFit: "contain" }}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/400x400?text=Изображение+недоступно";
                  }}
                />
              </div>
              
              {/* Дополнительные изображения */}
              {product.images && product.images.length > 1 && (
                <div className="thumbnail-images d-flex gap-2 justify-content-center">
                  {product.images.slice(0, 4).map((img, index) => (
                    <button
                      key={index}
                      className="btn btn-outline-secondary p-1"
                      onClick={() => {
                        // Меняем основное изображение
                        document.querySelector('.main-image-container img').src = getImageUrl(img);
                      }}
                    >
                      <img 
                        src={getImageUrl(img)} 
                        alt={`${product.name} ${index + 1}`}
                        style={{ width: "60px", height: "60px", objectFit: "contain" }}
                      />
                    </button>
                  ))}
                </div>
              )}
              
              {/* Бейджи */}
              <div className="mt-3 d-flex gap-2 flex-wrap">
                {product.discount > 0 && (
                  <span className="badge bg-danger fs-6">
                    СКИДКА {product.discount}%
                  </span>
                )}
                {product.is_new && (
                  <span className="badge bg-success fs-6">НОВИНКА</span>
                )}
                {product.stock > 0 ? (
                  <span className="badge bg-primary fs-6">
                    <i className="bi bi-check-circle me-1"></i>
                    В наличии
                  </span>
                ) : (
                  <span className="badge bg-secondary fs-6">Нет в наличии</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Информация о товаре */}
        <div className="col-lg-6">
          <div className="product-info">
            <h1 className="product-title mb-3">{product.name}</h1>
            
            {/* Рейтинг и отзывы */}
            <div className="d-flex align-items-center mb-3">
              <div className="rating d-flex">
                {renderStars(product.rating || 0)}
              </div>
              <span className="ms-2 text-muted">
                {product.rating || 0} ({product.reviews_count || 0} отзывов)
              </span>
              <span className="ms-3">
                <button 
                  className="btn btn-link text-decoration-none"
                  onClick={() => {
                    const element = document.getElementById('reviews');
                    if (element) element.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <i className="bi bi-chat-left-text"></i> Отзывы
                </button>
              </span>
            </div>

            {/* Цены */}
            <div className="product-price mb-4">
              <h2 className="text-primary mb-2">{formatPrice(product.price)}</h2>
              {product.compare_price && product.compare_price > product.price && (
                <>
                  <div className="text-muted text-decoration-line-through">
                    {formatPrice(product.compare_price)}
                  </div>
                  <div className="text-success">
                    <i className="bi bi-arrow-down"></i> Экономия {formatPrice(product.compare_price - product.price)}
                  </div>
                </>
              )}
              
              {/* Рассрочка */}
              <div className="mt-3">
                <div className="card bg-light border-0">
                  <div className="card-body py-2">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="small text-muted">Рассрочка 12 месяцев:</span>
                      <span className="fs-5 fw-bold text-primary">{calculateMonthlyPayment()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="product-description mb-4">{product.short_description || product.description}</p>

            {/* Выбор цвета */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-4">
                <h5>Цвет:</h5>
                <div className="d-flex flex-wrap gap-2">
                  {product.colors.map((color, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`btn ${selectedColor === color ? "btn-dark" : "btn-outline-dark"}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Выбор конфигурации */}
            {product.configurations && product.configurations.length > 0 && (
              <div className="mb-4">
                <h5>Конфигурация:</h5>
                <div className="d-flex flex-wrap gap-2">
                  {product.configurations.map((config, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`btn ${selectedConfig === config ? "btn-dark" : "btn-outline-dark"}`}
                      onClick={() => setSelectedConfig(config)}
                    >
                      {config}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Выбор количества */}
            <div className="mb-4">
              <h5>Количество:</h5>
              <div className="d-flex align-items-center" style={{ width: "150px" }}>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ width: "40px" }}
                >
                  -
                </button>
                <span className="mx-3 flex-grow-1 text-center fs-5">
                  {quantity}
                </span>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ width: "40px" }}
                >
                  +
                </button>
              </div>
              {product.stock > 0 && product.stock < 10 && (
                <div className="mt-2 text-warning small">
                  <i className="bi bi-exclamation-triangle"></i> Осталось всего {product.stock} шт.
                </div>
              )}
            </div>

            {/* Кнопки действий */}
            <div className="d-flex gap-3 mb-5">
              <button 
                className="btn btn-dark flex-grow-1 py-3 cart-animation"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="me-2" />
                {product.stock === 0 ? 'Нет в наличии' : 'Добавить в корзину'}
              </button>
              <button 
                className="btn btn-warning flex-grow-1 py-3"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
              >
                Купить сейчас
              </button>
              <button 
                className={`btn ${inWishlist ? 'btn-danger' : 'btn-outline-danger'}`}
                onClick={handleWishlistToggle}
                title={inWishlist ? "Удалить из избранного" : "Добавить в избранное"}
              >
                <Favorite />
              </button>
            </div>

            {/* Гарантии и доставка */}
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <div className="card border-0 bg-light h-100">
                  <div className="card-body text-center">
                    <LocalShipping style={{ fontSize: 32, color: '#28a745' }} className="mb-2" />
                    <h6>Быстрая доставка</h6>
                    <p className="small text-muted mb-0">2-3 дня по всей России</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card border-0 bg-light h-100">
                  <div className="card-body text-center">
                    <CheckCircle style={{ fontSize: 32, color: '#007bff' }} className="mb-2" />
                    <h6>Официальная гарантия</h6>
                    <p className="small text-muted mb-0">{product.warranty || '24 месяца'}</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card border-0 bg-light h-100">
                  <div className="card-body text-center">
                    <Shield style={{ fontSize: 32, color: '#ffc107' }} className="mb-2" />
                    <h6>Оригинальная продукция</h6>
                    <p className="small text-muted mb-0">100% гарантия подлинности</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card border-0 bg-light h-100">
                  <div className="card-body text-center">
                    <i className="bi bi-arrow-repeat" style={{ fontSize: 32, color: '#dc3545' }}></i>
                    <h6>Возврат 14 дней</h6>
                    <p className="small text-muted mb-0">Легкий возврат и обмен</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Характеристики */}
            {product.features && (
              <div className="mt-4 pt-4 border-top">
                <h4>Основные характеристики:</h4>
                <div className="row mt-3">
                  {Object.entries(product.features).map(([key, value], index) => (
                    <div key={index} className="col-md-6 mb-2">
                      <div className="d-flex">
                        <span className="text-muted flex-shrink-0" style={{ width: '120px' }}>{key}:</span>
                        <span className="fw-medium">{value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Дополнительные характеристики */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-4 pt-4 border-top">
                <h4>Детальные характеристики:</h4>
                <ul className="list-group list-group-flush mt-3">
                  {product.specifications.map((spec, index) => (
                    <li key={index} className="list-group-item bg-transparent ps-0 py-2 border-bottom">
                      <i className="bi bi-check-circle-fill text-success me-2"></i>
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Похожие товары */}
      {relatedProducts.length > 0 && (
        <div className="mt-5 pt-5 border-top">
          <h3 className="mb-4">Похожие товары</h3>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
            {relatedProducts.map(relatedProduct => (
              <div className="col" key={relatedProduct.id}>
                <div className="card h-100">
                  <img 
                    src={getImageUrl(relatedProduct.main_image || relatedProduct.image)} 
                    className="card-img-top p-3"
                    alt={relatedProduct.name}
                    style={{ height: '200px', objectFit: 'contain' }}
                  />
                  <div className="card-body">
                    <h6 className="card-title">{relatedProduct.name}</h6>
                    <p className="card-text text-primary fw-bold">
                      {formatPrice(relatedProduct.price)}
                    </p>
                    <button 
                      className="btn btn-sm btn-outline-primary w-100"
                      onClick={() => navigate(`/product/${relatedProduct.id}`)}
                    >
                      Подробнее
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Стили для анимации корзины */}
      <style jsx>{`
        .cart-animate {
          animation: addToCart 0.5s ease;
        }
        
        @keyframes addToCart {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        .thumbnail-images img {
          transition: transform 0.3s ease;
        }
        
        .thumbnail-images img:hover {
          transform: scale(1.1);
        }
        
        .breadcrumb {
          background: transparent;
          padding: 0;
        }
        
        .breadcrumb-item button:hover {
          color: #007bff !important;
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;