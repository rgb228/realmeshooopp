import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Star, StarBorder, Favorite, FavoriteBorder, FlashOn } from "@mui/icons-material";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Проверяем избранное при загрузке
  React.useEffect(() => {
    if (user) {
      const wishlist = JSON.parse(localStorage.getItem('realme_wishlist') || '[]');
      setIsFavorite(wishlist.includes(product.id));
    }
  }, [user, product.id]);

  const renderStars = (rating) => {
    const stars = [];
    const roundedRating = Math.round(rating * 2) / 2; // Округляем до 0.5
    
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(roundedRating)) {
        stars.push(<Star key={i} style={{ color: "#ffd700", fontSize: 16 }} />);
      } else if (i === Math.floor(roundedRating) && roundedRating % 1 !== 0) {
        stars.push(
          <div key={i} style={{ position: 'relative', display: 'inline-block' }}>
            <StarBorder style={{ color: "#ddd", fontSize: 16 }} />
            <Star 
              style={{ 
                color: "#ffd700", 
                fontSize: 16, 
                position: 'absolute', 
                left: 0, 
                width: '50%',
                overflow: 'hidden'
              }} 
            />
          </div>
        );
      } else {
        stars.push(<StarBorder key={i} style={{ color: "#ddd", fontSize: 16 }} />);
      }
    }
    return stars;
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    addToCart({
      ...product,
      image: product.main_image || product.image,
      category: product.category_id || product.category
    }, 1);
    
    // Анимация добавления
    const button = e.currentTarget;
    button.classList.add('added-to-cart');
    setTimeout(() => button.classList.remove('added-to-cart'), 1000);
    
    // Всплывающее уведомление
    showNotification(`${product.name} добавлен в корзину!`);
  };

  const handleQuickBuy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    addToCart({
      ...product,
      image: product.main_image || product.image,
      category: product.category_id || product.category
    }, 1);
    navigate("/cart");
  };

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      showNotification("Войдите в систему, чтобы добавить в избранное", "warning");
      navigate("/login");
      return;
    }
    
    const wishlist = JSON.parse(localStorage.getItem('realme_wishlist') || '[]');
    
    if (isFavorite) {
      const newWishlist = wishlist.filter(id => id !== product.id);
      localStorage.setItem('realme_wishlist', JSON.stringify(newWishlist));
      setIsFavorite(false);
      showNotification("Товар удален из избранного", "info");
    } else {
      wishlist.push(product.id);
      localStorage.setItem('realme_wishlist', JSON.stringify(wishlist));
      setIsFavorite(true);
      showNotification("Товар добавлен в избранное!", "success");
    }
  };

  const showNotification = (message, type = "success") => {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
      top: 20px;
      right: 20px;
      z-index: 9999;
      max-width: 300px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    notification.innerHTML = `
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      <div class="d-flex align-items-center">
        <i class="bi ${type === 'success' ? 'bi-check-circle' : type === 'warning' ? 'bi-exclamation-triangle' : 'bi-info-circle'} me-2"></i>
        ${message}
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Автоматическое удаление через 3 секунды
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 3000);
  };

  const formatPrice = (price) => {
    if (!price) return "Цена не указана";
    return `${price.toLocaleString('ru-RU')} ₽`;
  };

  const getImageUrl = () => {
    const image = product.main_image || product.image;
    if (!image) return "https://via.placeholder.com/300x300?text=No+Image";
    return image.startsWith('/') ? image : `/${image}`;
  };

  const hasOldPrice = () => {
    return product.compare_price && product.compare_price > product.price;
  };

  const calculateDiscount = () => {
    if (!hasOldPrice()) return 0;
    return Math.round((1 - product.price / product.compare_price) * 100);
  };

  return (
    <div 
      className="product-card position-relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Бейджи */}
      <div className="product-badges position-absolute top-0 start-0 d-flex flex-column gap-1 p-2">
        {product.discount > 0 && (
          <span className="badge bg-danger">
            -{product.discount}%
          </span>
        )}
        {product.is_new && (
          <span className="badge bg-success">Новинка</span>
        )}
        {product.best_seller && (
          <span className="badge bg-warning text-dark">
            <i className="bi bi-star-fill me-1"></i>Хит продаж
          </span>
        )}
      </div>

      {/* Кнопка избранного */}
      <button 
        className="btn btn-sm position-absolute top-0 end-0 m-2"
        onClick={handleFavorite}
        style={{
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2
        }}
        title={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
      >
        {isFavorite ? (
          <Favorite style={{ color: '#dc3545', fontSize: 20 }} />
        ) : (
          <FavoriteBorder style={{ color: '#666', fontSize: 20 }} />
        )}
      </button>

      <Link to={`/product/${product.id}`} className="product-card-link text-decoration-none text-dark">
        {/* Изображение */}
        <div className="product-image-container position-relative overflow-hidden rounded-top">
          <img 
            src={getImageUrl()} 
            alt={product.name} 
            className={`img-fluid w-100 ${isHovered ? 'hover-zoom' : ''}`}
            style={{ 
              height: '250px', 
              objectFit: 'contain',
              transition: 'transform 0.3s ease',
              backgroundColor: '#f8f9fa'
            }}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/300x300?text=No+Image";
            }}
          />
          
          {/* Быстрая покупка при наведении */}
          {isHovered && (
            <div className="position-absolute bottom-0 start-0 end-0 p-3 bg-gradient-dark">
              <button 
                className="btn btn-warning w-100 d-flex align-items-center justify-content-center gap-2"
                onClick={handleQuickBuy}
              >
                <FlashOn /> Быстрая покупка
              </button>
            </div>
          )}
        </div>

        {/* Информация о товаре */}
        <div className="product-info p-3">
          <h6 className="product-title mb-2" style={{ 
            height: '48px', 
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}>
            {product.name}
          </h6>
          
          {/* Рейтинг */}
          <div className="rating mb-2 d-flex align-items-center">
            <div className="d-flex">
              {renderStars(product.rating || 0)}
            </div>
            <span className="ms-2 small text-muted">({product.rating || 0})</span>
          </div>
          
          {/* Цены */}
          <div className="product-prices">
            {hasOldPrice() ? (
              <>
                <div className="d-flex align-items-center gap-2">
                  <div className="original-price text-muted text-decoration-line-through small">
                    {formatPrice(product.compare_price)}
                  </div>
                  <div className="discount-badge badge bg-danger small">
                    -{calculateDiscount()}%
                  </div>
                </div>
                <div className="price fw-bold fs-5 text-primary">
                  {formatPrice(product.price)}
                </div>
              </>
            ) : (
              <div className="price fw-bold fs-5 text-primary">
                {formatPrice(product.price)}
              </div>
            )}
          </div>

          {/* Краткое описание */}
          {product.short_description && (
            <div className="product-description mt-2 small text-muted" style={{
              height: '40px',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}>
              {product.short_description}
            </div>
          )}
        </div>
      </Link>
      
      {/* Кнопки действий */}
      <div className="product-card-buttons p-3 border-top">
        <div className="d-grid gap-2">
          <button 
            className="btn btn-outline-dark d-flex align-items-center justify-content-center gap-2"
            onClick={handleAddToCart}
          >
            <i className="bi bi-cart-plus"></i>
            <span>В корзину</span>
          </button>
          <button 
            className="btn btn-warning d-flex align-items-center justify-content-center gap-2"
            onClick={handleQuickBuy}
          >
            <i className="bi bi-bag-check"></i>
            <span>Купить</span>
          </button>
        </div>
      </div>

      {/* Стили */}
      <style jsx>{`
        .product-card {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }
        
        .hover-zoom {
          transform: scale(1.05);
        }
        
        .bg-gradient-dark {
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
        }
        
        .product-card-link {
          flex-grow: 1;
          display: block;
        }
        
        .product-image-container {
          height: 250px;
        }
        
        .added-to-cart {
          animation: cartBounce 0.5s ease;
        }
        
        @keyframes cartBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(0.9); }
        }
        
        .product-badges .badge {
          font-size: 0.75rem;
          padding: 0.25rem 0.5rem;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .product-card-buttons {
          margin-top: auto;
        }
        
        @media (max-width: 768px) {
          .product-card {
            margin-bottom: 1rem;
          }
          
          .product-image-container {
            height: 200px;
          }
          
          .product-info {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductCard;