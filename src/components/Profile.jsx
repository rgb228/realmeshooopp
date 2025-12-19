import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Person, 
  Email, 
  Phone, 
  LocationOn, 
  Edit,
  ShoppingCart,
  Favorite,
  ShoppingBag,
  Refresh
} from '@mui/icons-material';
import api from '../services/api';

const Profile = () => {
  const { user, logout, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [userOrders, setUserOrders] = useState([]);
  const [stats, setStats] = useState({
    orders: 0,
    cartItems: 0,
    totalSpent: 0
  });

  // ИЗМЕНЕНИЕ: Загружаем данные заказов при загрузке профиля
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        // Загружаем заказы пользователя
        const ordersResponse = await api.get(`/orders/user/${user.id}`);
        if (ordersResponse.data) {
          setUserOrders(ordersResponse.data);
          
          // Рассчитываем статистику
          const totalSpent = ordersResponse.data.reduce((sum, order) => 
            sum + (order.total_amount || 0), 0
          );
          
          setStats({
            orders: ordersResponse.data.length,
            cartItems: user.cartItems || 0,
            totalSpent
          });
        }
      } catch (err) {
        console.error('Ошибка загрузки данных профиля:', err);
        
        // Демо-данные если API не доступен
        if (err.code === 'ECONNABORTED' || !err.response) {
          const demoOrders = [
            { 
              id: 'ORD-001', 
              order_number: 'ORD-001',
              total_amount: 5999000, 
              status: 'Доставлен',
              created_at: '2024-01-15T10:30:00Z'
            },
            { 
              id: 'ORD-002', 
              order_number: 'ORD-002',
              total_amount: 1898000, 
              status: 'В обработке',
              created_at: '2024-01-10T14:45:00Z'
            }
          ];
          
          setUserOrders(demoOrders);
          setStats({
            orders: demoOrders.length,
            cartItems: user.cartItems || 0,
            totalSpent: demoOrders.reduce((sum, order) => sum + order.total_amount, 0)
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [user]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      // Обновляем данные профиля
      if (user && user.email) {
        // Можно добавить запрос для обновления данных пользователя
        // const response = await api.get(`/users/${user.id}`);
        // updateProfile(response.data);
        
        // Просто перезагружаем заказы
        const ordersResponse = await api.get(`/orders/user/${user.id}`);
        if (ordersResponse.data) {
          setUserOrders(ordersResponse.data);
          
          const totalSpent = ordersResponse.data.reduce((sum, order) => 
            sum + (order.total_amount || 0), 0
          );
          
          setStats({
            orders: ordersResponse.data.length,
            cartItems: user.cartItems || 0,
            totalSpent
          });
        }
      }
    } catch (err) {
      console.error('Ошибка обновления профиля:', err);
    } finally {
      setLoading(false);
    }
  };

  // ИЗМЕНЕНИЕ: Форматирование даты
  const formatDate = (dateString) => {
    if (!dateString) return 'Не указана';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // ИЗМЕНЕНИЕ: Форматирование цены
  const formatPrice = (price) => {
    if (!price) return '0 ₽';
    return `${price.toLocaleString('ru-RU')} ₽`;
  };

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-warning">
          <h4>Требуется авторизация</h4>
          <p>Пожалуйста, войдите в систему для просмотра профиля</p>
          <Link to="/login" className="btn btn-primary">Войти</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-md-4">
          <div className="card text-center">
            <div className="card-body">
              <div className="profile-image mb-3">
                <Person style={{ fontSize: 80, color: '#666' }} />
              </div>
              <h3>{user.name || 'Пользователь'}</h3>
              <p className="text-muted">{user.email}</p>
              
              <div className="d-flex justify-content-center gap-2">
                <Link 
                  to="/edit-profile" 
                  className="btn btn-outline-primary btn-sm"
                >
                  <Edit /> Редактировать
                </Link>
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  onClick={handleRefresh}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    <Refresh />
                  )}
                </button>
              </div>
            </div>
          </div>
          
          <div className="card mt-3">
            <div className="card-body">
              <h5>Статистика</h5>
              <div className="d-flex justify-content-between mb-2">
                <span>Заказов:</span>
                <strong>{stats.orders}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>В корзине:</span>
                <strong>{stats.cartItems}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Потрачено:</span>
                <strong className="text-success">{formatPrice(stats.totalSpent)}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Баллов:</span>
                <strong className="text-warning">{user.points || 0}</strong>
              </div>
            </div>
          </div>
          
          <div className="card mt-3">
            <div className="card-body">
              <h5>Мои списки</h5>
              <div className="d-grid gap-2">
                <Link to="/wishlist" className="btn btn-outline-danger">
                  <Favorite /> Список желаний
                </Link>
                <Link to="/cart" className="btn btn-outline-primary">
                  <ShoppingCart /> Корзина
                </Link>
                <Link to="/enhanced-profile" className="btn btn-outline-info">
                  <Person /> Расширенный профиль
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-8">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Информация о профиле</h4>
              <span className="badge bg-primary">
                ID: {user.id || 'N/A'}
              </span>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-md-6">
                  <h6><Email /> Email</h6>
                  <p>{user.email || 'Не указан'}</p>
                </div>
                <div className="col-md-6">
                  <h6><Phone /> Телефон</h6>
                  <p>{user.phone || 'Не указан'}</p>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-12">
                  <h6><LocationOn /> Адрес доставки</h6>
                  <p>{user.address || 'Не указан'}</p>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <h6>Дата регистрации</h6>
                  <p className="text-muted">
                    {user.created_at ? formatDate(user.created_at) : 'Неизвестно'}
                  </p>
                </div>
                <div className="col-md-6">
                  <h6>Последнее обновление</h6>
                  <p className="text-muted">
                    {user.updated_at ? formatDate(user.updated_at) : 'Неизвестно'}
                  </p>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <Link 
                    to="/orders" 
                    className="btn btn-warning w-100"
                  >
                    <ShoppingBag /> Мои заказы ({stats.orders})
                  </Link>
                </div>
                <div className="col-md-6">
                  <button 
                    className="btn btn-danger w-100"
                    onClick={logout}
                  >
                    Выйти
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="card mt-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Последние заказы</h4>
              <span className="badge bg-secondary">
                {userOrders.length} заказ{userOrders.length !== 1 ? 'а' : ''}
              </span>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="text-center py-3">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Загрузка...</span>
                  </div>
                  <p className="mt-2">Загружаем заказы...</p>
                </div>
              ) : userOrders.length > 0 ? (
                <div className="list-group">
                  {userOrders.slice(0, 3).map((order, index) => (
                    <div key={order.id || index} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>Заказ #{order.order_number || order.id}</strong>
                          <div className="small text-muted">
                            {formatDate(order.created_at || order.date)}
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="text-success fw-bold">
                            {formatPrice(order.total_amount || order.total)}
                          </div>
                          <span className={`badge ${
                            order.status === 'Доставлен' || order.status === 'delivered' ? 'bg-success' :
                            order.status === 'В обработке' || order.status === 'processing' ? 'bg-warning' :
                            order.status === 'В пути' || order.status === 'shipping' ? 'bg-info' : 'bg-secondary'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {userOrders.length > 3 && (
                    <div className="text-center mt-3">
                      <Link to="/orders" className="btn btn-outline-primary btn-sm">
                        Показать все заказы ({userOrders.length})
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <ShoppingBag style={{ fontSize: 48, color: '#ddd', marginBottom: '15px' }} />
                  <h5>У вас еще нет заказов</h5>
                  <p className="text-muted">Совершите первую покупку!</p>
                  <Link to="/catalog" className="btn btn-primary">
                    Перейти в каталог
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;