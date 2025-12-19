import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { 
  Search, 
  ShoppingCart, 
  Person, 
  Favorite, 
  ShoppingBag, 
  ExitToApp, 
  Close, 
  LocationOn,
  Menu as MenuIcon
} from "@mui/icons-material";
import api from "../services/api";

const Header = () => {
  const { cartCount } = useCart();
  const { user, logout, serverStatus } = useAuth();
  const navigate = useNavigate();
  
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);
  const menuRef = useRef(null);

  // Закрытие поиска при клике вне его области
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
        setSearchResults([]);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      // Используем API для поиска
      const response = await api.get('/products', {
        params: { search: searchQuery, limit: 5 }
      });
      
      setSearchResults(response.data);
      
      if (response.data.length === 0) {
        setSearchResults([{ id: 0, name: "Ничего не найдено", noResults: true }]);
      }
    } catch (error) {
      console.error("Ошибка поиска:", error);
      
      // Демо-результаты поиска
      const demoProducts = [
        { id: 1, name: "Realme 10 Pro+ 5G", price: 5999000, main_image: "/assets/foto/bannerimage.png" },
        { id: 2, name: "Realme C33", price: 1898000, main_image: "/assets/foto/foto1.png" },
        { id: 3, name: "Realme GT Neo 3", price: 7999000, main_image: "/assets/foto/foto3.png" }
      ].filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5);
      
      setSearchResults(demoProducts.length > 0 ? demoProducts : [
        { id: 0, name: "Ничего не найдено", noResults: true }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    if (productId === 0) return;
    navigate(`/product/${productId}`);
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    if (searchOpen) {
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <header className="shapka">
      {/* Мобильное меню */}
      <div className="d-lg-none">
        <button 
          className="btn btn-link text-dark p-0 me-3"
          onClick={toggleMobileMenu}
        >
          <MenuIcon style={{ fontSize: 28 }} />
        </button>
      </div>
      
      <Link to="/" className="d-flex align-items-center">
        <img 
          className="realmi" 
          src="/assets/foto/logo 2.png" 
          alt="Realme Logo" 
        />
      </Link>
      
      {/* Навигационное меню для десктопа */}
      <div className="nav-menu d-none d-lg-flex">
        <Link className="heigh" to="/catalog?category=smartphone">Смартфоны</Link>
        <Link className="heigh" to="/catalog?category=tv">Телевизоры</Link>
        <Link className="heigh" to="/catalog?category=laptop">Ноутбуки</Link>
        <Link className="heigh" to="/catalog?category=accessories">Аксессуары</Link>
      </div>
      
      <div className="free" ref={searchRef}>
        {/* Индикатор статуса сервера */}
        {serverStatus === 'offline' && (
          <span className="badge bg-warning text-dark me-2" title="Сервер недоступен">
            <i className="bi bi-wifi-off"></i> Офлайн
          </span>
        )}

        {/* ИКОНКА КАРТЫ МАГАЗИНОВ */}
        <Link 
          to="/store-locator" 
          className="d-none d-md-inline-flex align-items-center text-decoration-none text-dark mx-2"
          title="Найти магазин"
        >
          <LocationOn style={{ fontSize: 28, cursor: "pointer" }} />
        </Link>

        {/* Поиск */}
        <div className="search-container position-relative">
          {searchOpen ? (
            <div className="search-box active">
              <form onSubmit={handleSearch} className="d-flex align-items-center">
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="Поиск товаров..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <button 
                  type="button" 
                  className="btn btn-link text-dark ms-2"
                  onClick={clearSearch}
                  disabled={!searchQuery}
                >
                  <Close />
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary ms-2"
                  disabled={!searchQuery.trim() || loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </span>
                  ) : (
                    <Search />
                  )}
                </button>
              </form>
              
              {/* Результаты поиска */}
              {searchResults.length > 0 && (
                <div className="search-results card mt-2">
                  <div className="card-body p-2">
                    {searchResults.map((item) => (
                      <div
                        key={item.id}
                        className={`search-result-item p-2 ${item.noResults ? 'text-muted' : 'hover-bg-light'}`}
                        onClick={() => !item.noResults && handleProductClick(item.id)}
                        style={{ 
                          cursor: item.noResults ? 'default' : 'pointer',
                          borderBottom: '1px solid #eee' 
                        }}
                      >
                        {item.noResults ? (
                          <div className="text-center">
                            {item.name}
                          </div>
                        ) : (
                          <div className="d-flex align-items-center">
                            <div className="flex-shrink-0 me-3">
                              <img 
                                src={item.main_image || item.image} 
                                alt={item.name}
                                style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                                onError={(e) => {
                                  e.target.src = "https://via.placeholder.com/40x40?text=No+Img";
                                }}
                              />
                            </div>
                            <div className="flex-grow-1">
                              <div className="small">{item.name}</div>
                              <div className="text-primary small">
                                {item.price?.toLocaleString('ru-RU')} ₽
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {!searchResults[0]?.noResults && searchResults.length > 0 && (
                      <div className="text-center mt-2">
                        <Link 
                          to={`/catalog?search=${searchQuery}`}
                          className="btn btn-sm btn-outline-primary w-100"
                          onClick={() => setSearchOpen(false)}
                        >
                          Показать все результаты
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Search 
              style={{ fontSize: 28, margin: "0 10px", cursor: "pointer" }} 
              onClick={toggleSearch}
              className="search-icon"
            />
          )}
        </div>

        {/* Корзина */}
        <Link to="/cart" className="position-relative mx-2 text-decoration-none text-dark">
          <ShoppingCart style={{ fontSize: 28 }} />
          {cartCount > 0 && (
            <span className="cart-count">{cartCount}</span>
          )}
        </Link>
        
        {/* Пользователь */}
        {user ? (
          <div className="dropdown d-none d-md-inline-block">
            <button 
              className="btn btn-link text-dark p-0 d-flex align-items-center"
              style={{ minWidth: "auto" }}
              data-bs-toggle="dropdown"
            >
              <Person style={{ fontSize: 28, marginRight: "5px" }} />
              <span style={{ fontSize: "0.9rem" }}>{user.name}</span>
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <Link className="dropdown-item" to="/profile">
                  <Person fontSize="small" className="me-2" /> Мой профиль
                </Link>
              </li>
              <li>
                <Link className="dropdown-item" to="/enhanced-profile">
                  <Person fontSize="small" className="me-2" /> Расширенный профиль
                </Link>
              </li>
              <li>
                <Link className="dropdown-item" to="/orders">
                  <ShoppingBag fontSize="small" className="me-2" /> Мои заказы
                </Link>
              </li>
              <li>
                <Link className="dropdown-item" to="/wishlist">
                  <Favorite fontSize="small" className="me-2" /> Список желаний
                </Link>
              </li>
              <li>
                <Link className="dropdown-item" to="/cart">
                  <ShoppingCart fontSize="small" className="me-2" /> Корзина ({cartCount})
                </Link>
              </li>
              <li>
                <Link className="dropdown-item" to="/store-locator">
                  <LocationOn fontSize="small" className="me-2" /> Магазины на карте
                </Link>
              </li>
              <li><hr className="dropdown-divider" /></li>
              <li>
                <button className="dropdown-item" onClick={logout}>
                  <ExitToApp fontSize="small" className="me-2" /> Выйти
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <Link to="/login" className="d-none d-md-inline-flex align-items-center text-decoration-none text-dark mx-2">
            <Person style={{ fontSize: 28, verticalAlign: "middle" }} />
            <span style={{ marginLeft: "5px", fontSize: "0.9rem" }}>Войти</span>
          </Link>
        )}
      </div>

      {/* Мобильное меню (выпадающее) */}
      {mobileMenuOpen && (
        <div 
          ref={menuRef}
          className="mobile-menu d-lg-none position-absolute top-100 start-0 w-100 bg-white shadow-lg"
          style={{ zIndex: 1050 }}
        >
          <div className="container py-3">
            {/* Статус сервера в мобильном меню */}
            {serverStatus === 'offline' && (
              <div className="alert alert-warning py-2 mb-3">
                <small>
                  <i className="bi bi-exclamation-triangle me-1"></i>
                  Работаем в офлайн-режиме
                </small>
              </div>
            )}

            {/* Мобильная навигация */}
            <div className="nav-mobile mb-4">
              <div className="d-grid gap-2">
                <button 
                  className="btn btn-outline-dark text-start"
                  onClick={() => handleNavigation("/catalog?category=smartphone")}
                >
                  Смартфоны
                </button>
                <button 
                  className="btn btn-outline-dark text-start"
                  onClick={() => handleNavigation("/catalog?category=tv")}
                >
                  Телевизоры
                </button>
                <button 
                  className="btn btn-outline-dark text-start"
                  onClick={() => handleNavigation("/catalog?category=laptop")}
                >
                  Ноутбуки
                </button>
                <button 
                  className="btn btn-outline-dark text-start"
                  onClick={() => handleNavigation("/catalog?category=accessories")}
                >
                  Аксессуары
                </button>
              </div>
            </div>

            {/* Мобильные ссылки пользователя */}
            <div className="user-mobile mb-4">
              {user ? (
                <>
                  <div className="d-flex align-items-center mb-3">
                    <Person className="me-2" />
                    <div>
                      <div className="fw-bold">{user.name}</div>
                      <div className="small text-muted">{user.email}</div>
                    </div>
                  </div>
                  <div className="d-grid gap-2">
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => handleNavigation("/profile")}
                    >
                      Профиль
                    </button>
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => handleNavigation("/orders")}
                    >
                      Заказы
                    </button>
                    <button 
                      className="btn btn-outline-danger"
                      onClick={() => handleNavigation("/wishlist")}
                    >
                      Избранное
                    </button>
                    <button 
                      className="btn btn-outline-dark"
                      onClick={() => handleNavigation("/store-locator")}
                    >
                      Магазины
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={logout}
                    >
                      Выйти
                    </button>
                  </div>
                </>
              ) : (
                <div className="d-grid gap-2">
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleNavigation("/login")}
                  >
                    Войти в аккаунт
                  </button>
                  <button 
                    className="btn btn-outline-primary"
                    onClick={() => handleNavigation("/catalog")}
                  >
                    Просмотреть каталог
                  </button>
                </div>
              )}
            </div>

            {/* Мобильная информация */}
            <div className="text-center">
              <small className="text-muted">
                Realme Shop © {new Date().getFullYear()}
              </small>
            </div>
          </div>
        </div>
      )}

      {/* Стили для мобильного меню */}
      <style jsx>{`
        .mobile-menu {
          max-height: 80vh;
          overflow-y: auto;
          border-top: 1px solid #dee2e6;
        }
        @media (max-width: 576px) {
          .shapka {
            padding: 15px 20px;
          }
          .realmi {
            height: 30px;
          }
          .cart-count {
            top: -5px;
            right: -5px;
            width: 18px;
            height: 18px;
            font-size: 10px;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;