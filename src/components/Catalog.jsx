import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard.jsx";
import api, { getProducts, getCategories } from "../services/api";

const Catalog = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [draggedItem, setDraggedItem] = useState(null);
  const [serverStatus, setServerStatus] = useState("checking");
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setServerStatus("checking");
      
      try {
        console.log("Загружаем данные с API (localhost:5000)...");
        
        // Проверяем статус сервера
        try {
          await api.get('/health');
          setServerStatus("online");
        } catch {
          setServerStatus("offline");
          console.log("Сервер недоступен, используем демо-данные");
        }
        
        // Загружаем продукты и категории
        const [productsResponse, categoriesResponse] = await Promise.all([
          getProducts({ limit: 100 }),
          getCategories()
        ]);
        
        console.log("Товаров получено:", productsResponse.data.length);
        console.log("Категорий получено:", categoriesResponse.data.length);
        
        const productsData = productsResponse.data;
        const categoriesData = categoriesResponse.data;
        
        // Добавляем категорию "Все товары"
        const allCategories = [
          { 
            id: "all", 
            name: "Все товары", 
            icon: "", 
            count: productsData.length,
            order: 0
          },
          // Преобразуем категории для фронтенда
          ...categoriesData.map(cat => ({
            ...cat,
            count: productsData.filter(p => p.category_id === cat.id).length,
            order: cat.order || parseInt(cat.id.replace(/\D/g, '')) || 999
          }))
        ];
        
        // Сортируем категории по order
        allCategories.sort((a, b) => a.order - b.order);
        
        setProducts(productsData);
        setFilteredProducts(productsData);
        setCategories(allCategories);
        
        console.log("Данные успешно загружены!");
        
        // Проверяем параметры URL для поиска
        const searchParams = new URLSearchParams(location.search);
        const urlSearch = searchParams.get('search');
        const urlCategory = searchParams.get('category');
        
        if (urlSearch) {
          setSearchQuery(urlSearch);
        }
        
        if (urlCategory) {
          setSelectedCategory(urlCategory);
        }
        
      } catch (err) {
        console.error("Ошибка загрузки с API:", err);
        setServerStatus("offline");
        
        // Демо данные
        const demoProducts = [
          {
            id: 1,
            name: "Realme 10 Pro+ 5G",
            short_description: "Изогнутый дисплей, новое видение | 120Hz изогнутый дисплей | 108MP Pro Light камера",
            price: 5999000,
            compare_price: 6499000,
            main_image: "/assets/foto/bannerimage.png",
            category_id: "smartphone",
            discount: 8,
            rating: 4.5
          },
          {
            id: 2,
            name: "Realme C33",
            short_description: "Смартфон с большой батареей и надежной производительностью",
            price: 1898000,
            compare_price: 1999000,
            main_image: "/assets/foto/foto1.png",
            category_id: "smartphone",
            discount: 5,
            rating: 4.2
          },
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
            id: 4,
            name: "Realme Smart TV 32\"",
            short_description: "Умный телевизор Android с четким изображением",
            price: 2499000,
            compare_price: 2799000,
            main_image: "/assets/foto/cateogoryimage2.png",
            category_id: "tv",
            discount: 11,
            rating: 4.3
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
          },
          {
            id: 6,
            name: "Realme Buds Air 3",
            short_description: "Беспроводные наушники с шумоподавлением",
            price: 799000,
            compare_price: 999000,
            main_image: "/assets/foto/categoryimage4.png",
            category_id: "accessories",
            discount: 20,
            rating: 4.6
          }
        ];
        
        const demoCategories = [
          { id: "all", name: "Все товары", icon: "", count: demoProducts.length, order: 0 },
          { id: "smartphone", name: "Смартфоны", icon: "/assets/foto/categoryimage1.png", count: 3, order: 1 },
          { id: "tv", name: "Телевизоры", icon: "/assets/foto/cateogoryimage2.png", count: 1, order: 2 },
          { id: "laptop", name: "Ноутбуки", icon: "/assets/foto/cateogoryimage3.png", count: 0, order: 3 },
          { id: "accessories", name: "Аксессуары", icon: "/assets/foto/categoryimage4.png", count: 1, order: 4 }
        ];
        
        setProducts(demoProducts);
        setFilteredProducts(demoProducts);
        setCategories(demoCategories);
        
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [location]);

  // Эффект для фильтрации товаров
  useEffect(() => {
    let result = [...products];
    
    // Фильтр по категории
    if (selectedCategory !== "all") {
      result = result.filter(product => product.category_id === selectedCategory);
    }
    
    // Фильтр по поисковому запросу
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(product => 
        product.name.toLowerCase().includes(query) ||
        (product.short_description && product.short_description.toLowerCase().includes(query)) ||
        (product.description && product.description.toLowerCase().includes(query))
      );
    }
    
    // Фильтр по цене
    if (priceFilter !== "all") {
      switch(priceFilter) {
        case "under-2m":
          result = result.filter(p => p.price < 2000000);
          break;
        case "2m-5m":
          result = result.filter(p => p.price >= 2000000 && p.price <= 5000000);
          break;
        case "5m-10m":
          result = result.filter(p => p.price > 5000000 && p.price <= 10000000);
          break;
        case "over-10m":
          result = result.filter(p => p.price > 10000000);
          break;
        default:
    // Оставляем все товары
    break;
}
    }
    
    // Сортировка
    switch(sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "discount":
        result.sort((a, b) => (b.discount || 0) - (a.discount || 0));
        break;
      case "rating":
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
    // Оставляем исходный порядок
    break;
}
    
    setFilteredProducts(result);
  }, [selectedCategory, searchQuery, priceFilter, sortBy, products]);

  const handleSearch = (query, productsArray = products) => {
    setSearchQuery(query);
    
    // Обновляем URL если поиск из формы
    if (query) {
      navigate(`/catalog?search=${encodeURIComponent(query)}`, { replace: true });
    } else {
      navigate('/catalog', { replace: true });
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setSearchQuery("");
    
    if (categoryId === "all") {
      navigate('/catalog', { replace: true });
    } else {
      navigate(`/catalog?category=${categoryId}`, { replace: true });
    }
  };

  // Drag & Drop для категорий
  const handleDragStart = (e, categoryId) => {
    setDraggedItem(categoryId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetCategoryId) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetCategoryId) return;
    
    const newCategories = [...categories];
    const draggedIndex = newCategories.findIndex(cat => cat.id === draggedItem);
    const targetIndex = newCategories.findIndex(cat => cat.id === targetCategoryId);
    
    if (draggedIndex !== -1 && targetIndex !== -1) {
      const [draggedCat] = newCategories.splice(draggedIndex, 1);
      newCategories.splice(targetIndex, 0, draggedCat);
      
      // Обновляем порядок
      newCategories.forEach((cat, index) => {
        cat.order = index;
      });
      
      setCategories(newCategories);
      
      // Сохраняем порядок в localStorage для сохранения между сессиями
      const order = newCategories.reduce((acc, cat, idx) => {
        acc[cat.id] = idx;
        return acc;
      }, {});
      localStorage.setItem('categoryOrder', JSON.stringify(order));
    }
    
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  // Восстановление порядка из localStorage
  useEffect(() => {
    const savedOrder = localStorage.getItem('categoryOrder');
    if (savedOrder && categories.length > 0) {
      const order = JSON.parse(savedOrder);
      const sortedCategories = [...categories].sort((a, b) => {
        return (order[a.id] || 999) - (order[b.id] || 999);
      });
      setCategories(sortedCategories);
    }
}, [categories]); // Добавьте categories в зависимости

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Загружаем каталог...</p>
        {serverStatus === "checking" && (
          <p className="text-muted small">Проверяем подключение к серверу...</p>
        )}
      </div>
    );
  }

  return (
    <div className="catalog-page container py-4">
      <h1 className="text-center mb-4">Каталог товаров</h1>
      
      {/* Статус сервера */}
      {serverStatus === "offline" && (
        <div className="alert alert-warning mb-4">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Внимание:</strong> Сервер недоступен. Работаем с демо-данными.
          <div className="small mt-1">
            Для полной функциональности запустите сервер: <code>node server.js</code> в папке realme-shop-backend
          </div>
        </div>
      )}
      
      {/* Поисковая строка */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Поиск товаров..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                <button 
                  className="btn btn-primary"
                  onClick={() => handleSearch(searchQuery)}
                >
                  <i className="bi bi-search"></i> Найти
                </button>
                {searchQuery && (
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => handleSearch("")}
                  >
                    <i className="bi bi-x"></i> Очистить
                  </button>
                )}
              </div>
              
              {searchQuery && (
                <div className="mt-2">
                  <small className="text-muted">
                    Найдено {filteredProducts.length} товаров по запросу "{searchQuery}"
                  </small>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Сайдбар с фильтрами */}
        <div className="col-lg-3 mb-4">
          <div className="sticky-top" style={{ top: '20px' }}>
            <div className="card mb-3">
              <div className="card-header">
                <h5 className="mb-0">Категории</h5>
              </div>
              <div className="card-body p-0">
                <div className="list-group list-group-flush">
                  <button
                    className={`list-group-item list-group-item-action ${selectedCategory === "all" ? "active" : ""}`}
                    onClick={() => handleCategorySelect("all")}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <span>Все товары</span>
                      <span className="badge bg-primary rounded-pill">
                        {products.length}
                      </span>
                    </div>
                  </button>
                  
                  {categories.slice(1).map((category) => (
                    <button
                      key={category.id}
                      className={`list-group-item list-group-item-action ${selectedCategory === category.id ? "active" : ""} ${draggedItem === category.id ? 'dragging' : ''}`}
                      onClick={() => handleCategorySelect(category.id)}
                      draggable
                      onDragStart={(e) => handleDragStart(e, category.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, category.id)}
                      onDragEnd={handleDragEnd}
                      style={{ cursor: 'move' }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span>{category.name}</span>
                        <div className="d-flex align-items-center gap-2">
                          <span className="badge bg-secondary rounded-pill">
                            {category.count}
                          </span>
                          <i className="bi bi-grip-vertical text-muted"></i>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Фильтр по цене */}
            <div className="card mb-3">
              <div className="card-header">
                <h5 className="mb-0">Фильтр по цене</h5>
              </div>
              <div className="card-body">
                <div className="list-group list-group-flush">
                  <button
                    className={`list-group-item list-group-item-action ${priceFilter === "all" ? "active" : ""}`}
                    onClick={() => setPriceFilter("all")}
                  >
                    Все цены
                  </button>
                  <button
                    className={`list-group-item list-group-item-action ${priceFilter === "under-2m" ? "active" : ""}`}
                    onClick={() => setPriceFilter("under-2m")}
                  >
                    До 2 000 000 ₽
                  </button>
                  <button
                    className={`list-group-item list-group-item-action ${priceFilter === "2m-5m" ? "active" : ""}`}
                    onClick={() => setPriceFilter("2m-5m")}
                  >
                    2 000 000 - 5 000 000 ₽
                  </button>
                  <button
                    className={`list-group-item list-group-item-action ${priceFilter === "5m-10m" ? "active" : ""}`}
                    onClick={() => setPriceFilter("5m-10m")}
                  >
                    5 000 000 - 10 000 000 ₽
                  </button>
                  <button
                    className={`list-group-item list-group-item-action ${priceFilter === "over-10m" ? "active" : ""}`}
                    onClick={() => setPriceFilter("over-10m")}
                  >
                    Более 10 000 000 ₽
                  </button>
                </div>
              </div>
            </div>

            {/* Сортировка */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Сортировка</h5>
              </div>
              <div className="card-body">
                <select 
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="default">По умолчанию</option>
                  <option value="price-low">Цена: по возрастанию</option>
                  <option value="price-high">Цена: по убыванию</option>
                  <option value="name-asc">Название: А-Я</option>
                  <option value="name-desc">Название: Я-А</option>
                  <option value="discount">Скидка: большая сначала</option>
                  <option value="rating">Рейтинг: высокий сначала</option>
                </select>
              </div>
            </div>

            {/* Информация о drag & drop */}
            <div className="card mt-3">
              <div className="card-body">
                <p className="small text-muted mb-0">
                  <i className="bi bi-info-circle me-1"></i>
                  Перетащите категории чтобы изменить порядок
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Список товаров */}
        <div className="col-lg-9">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-5">
              <div className="empty-state">
                <i className="bi bi-search display-1 text-muted mb-3"></i>
                <h4>Товары не найдены</h4>
                <p className="text-muted">
                  {searchQuery 
                    ? `Нет товаров соответствующих запросу "${searchQuery}"`
                    : "В этой категории пока нет товаров"}
                </p>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                    setPriceFilter("all");
                    setSortBy("default");
                  }}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Сбросить фильтры
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Информация о результатах */}
              <div className="card mb-4">
                <div className="card-body py-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <span className="text-muted">
                        Показано {filteredProducts.length} из {products.length} товаров
                      </span>
                      {selectedCategory !== "all" && (
                        <span className="ms-3">
                          Категория: <strong>{categories.find(c => c.id === selectedCategory)?.name}</strong>
                        </span>
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <button 
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => {
                          setSelectedCategory("all");
                          setSearchQuery("");
                          setPriceFilter("all");
                          setSortBy("default");
                        }}
                      >
                        <i className="bi bi-x-circle me-1"></i>
                        Сбросить
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Сетка товаров */}
              <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                {filteredProducts.map(product => (
                  <div className="col" key={product.id}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>

              {/* Пагинация (если много товаров) */}
              {filteredProducts.length > 12 && (
                <div className="mt-5">
                  <nav aria-label="Page navigation">
                    <ul className="pagination justify-content-center">
                      <li className="page-item disabled">
                        <button className="page-link">Назад</button>
                      </li>
                      <li className="page-item active">
                        <button className="page-link">1</button>
                      </li>
                      <li className="page-item">
                        <button className="page-link">2</button>
                      </li>
                      <li className="page-item">
                        <button className="page-link">3</button>
                      </li>
                      <li className="page-item">
                        <button className="page-link">Вперед</button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Catalog;