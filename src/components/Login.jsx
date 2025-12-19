import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Email, Lock, Person } from '@mui/icons-material';
import api from '../services/api';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ИЗМЕНЕНИЕ: Получаем только logout из AuthContext
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isLogin) {
        // ИЗМЕНЕНИЕ: Используем API вашего бэкенда
        const response = await api.post('/auth/login', { email, password });
        
        if (response.data && response.data.user) {
          // Сохраняем пользователя и токен
          const userData = response.data.user;
          const token = response.data.token;
          
          // Сохраняем в localStorage
          localStorage.setItem('realme_user', JSON.stringify(userData));
          localStorage.setItem('realme_token', token);
          
          // Перезагружаем страницу для обновления AuthContext
          window.location.href = '/profile';
        } else {
          setError('Неверные учетные данные');
        }
      } else {
        // Регистрация
        const response = await api.post('/auth/register', { 
          email, 
          password, 
          name,
          first_name: name.split(' ')[0] || name,
          last_name: name.split(' ')[1] || ''
        });
        
        if (response.data && response.data.user) {
          // Автоматически логиним после регистрации
          const loginResponse = await api.post('/auth/login', { email, password });
          
          const userData = loginResponse.data.user;
          const token = loginResponse.data.token;
          
          localStorage.setItem('realme_user', JSON.stringify(userData));
          localStorage.setItem('realme_token', token);
          
          window.location.href = '/profile';
        }
      }
    } catch (err) {
      console.error('Ошибка авторизации:', err);
      
      // ИЗМЕНЕНИЕ: Показываем понятные сообщения об ошибках
      if (err.response) {
        if (err.response.status === 401) {
          setError('Неверный email или пароль');
        } else if (err.response.status === 400) {
          setError('Пожалуйста, проверьте введенные данные');
        } else if (err.response.status === 409 && !isLogin) {
          setError('Пользователь с таким email уже существует');
        } else {
          setError(err.response.data?.error || 'Произошла ошибка сервера');
        }
      } else if (err.request) {
        // Если нет ответа от сервера
        if (err.code === 'ECONNABORTED') {
          setError('Таймаут запроса. Сервер не отвечает');
        } else {
          setError('Не удалось подключиться к серверу. Проверьте:');
          setError(prev => prev + '\n1. Сервер запущен (node server.js)');
          setError(prev => prev + '\n2. Адрес: http://localhost:5000');
        }
      } else {
        setError('Ошибка сети. Проверьте подключение к интернету');
      }
      
      // ИЗМЕНЕНИЕ: Демо-режим если сервер не доступен
      if (err.code === 'ECONNABORTED' || !err.response) {
        setError(prev => prev + '\n\n⚠️ Работаем в демо-режиме. Данные сохраняются только в браузере.');
        
        // Демо-авторизация
        setTimeout(() => {
          const demoUser = {
            id: Date.now(),
            email,
            name: isLogin ? email.split('@')[0] : name,
            phone: '',
            address: '',
            orders: 0,
            cartItems: 0,
            points: isLogin ? 150 : 50,
            recentOrders: []
          };
          
          localStorage.setItem('realme_user', JSON.stringify(demoUser));
          alert('⚠️ Демо-режим: авторизация прошла успешно!');
          navigate('/profile');
        }, 1000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header text-center">
              <h3>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h3>
              <p className="text-muted mb-0 small">
                Подключение к: http://localhost:5000
              </p>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-warning">
                  {error.split('\n').map((line, index) => (
                    <div key={index}>{line}</div>
                  ))}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                {!isLogin && (
                  <div className="mb-3">
                    <label className="form-label">
                      <Person /> Имя
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                )}
                
                <div className="mb-3">
                  <label className="form-label">
                    <Email /> Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                
                <div className="mb-3">
                  <label className="form-label">
                    <Lock /> Пароль
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength="6"
                    disabled={loading}
                  />
                  <small className="text-muted">Минимум 6 символов</small>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 mb-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      {isLogin ? 'Вход...' : 'Регистрация...'}
                    </>
                  ) : (
                    isLogin ? 'Войти' : 'Зарегистрироваться'
                  )}
                </button>
                
                <div className="text-center">
                  <button
                    type="button"
                    className="btn btn-link"
                    onClick={() => setIsLogin(!isLogin)}
                    disabled={loading}
                  >
                    {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войдите'}
                  </button>
                </div>
              </form>
              
              <hr />
              
              <div className="text-center">
                <p className="mb-2">Тестовые данные для демо:</p>
                <div className="mb-3">
                  <button 
                    type="button" 
                    className="btn btn-sm btn-outline-secondary me-2"
                    onClick={() => {
                      setEmail('admin@realme.ru');
                      setPassword('admin123');
                    }}
                    disabled={loading}
                  >
                    Админ
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => {
                      setEmail('user@realme.ru');
                      setPassword('test123');
                    }}
                    disabled={loading}
                  >
                    Пользователь
                  </button>
                </div>
                
                <p>Или войдите с помощью</p>
                <div className="d-flex justify-content-center gap-3">
                  <button 
                    className="btn btn-outline-dark"
                    disabled={loading}
                  >
                    Google
                  </button>
                  <button 
                    className="btn btn-outline-primary"
                    disabled={loading}
                  >
                    Facebook
                  </button>
                </div>
              </div>
              
              <div className="mt-3 text-center">
                <Link to="/" className="text-decoration-none">
                  ← Вернуться на главную
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;