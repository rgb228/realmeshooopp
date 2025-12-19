import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [serverStatus, setServerStatus] = useState('checking');

  // Проверка статуса сервера при загрузке
  useEffect(() => {
    const checkServer = async () => {
      try {
        await api.get('/health');
        setServerStatus('online');
      } catch (error) {
        console.log('Сервер недоступен, работаем в офлайн режиме');
        setServerStatus('offline');
      }
    };

    checkServer();
  }, []);

  // Загружаем данные из localStorage при инициализации
  useEffect(() => {
    const loadSavedAuth = () => {
      try {
        const savedUser = localStorage.getItem('realme_user');
        const savedToken = localStorage.getItem('realme_token');
        
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
        
        if (savedToken) {
          setToken(savedToken);
        }
      } catch (err) {
        console.error('Ошибка загрузки сохраненной авторизации:', err);
        localStorage.removeItem('realme_user');
        localStorage.removeItem('realme_token');
      } finally {
        setLoading(false);
      }
    };

    loadSavedAuth();
  }, []);

  // Функция входа с использованием API бэкенда
  const login = async (email, password) => {
    try {
      console.log('Авторизация пользователя:', email);
      
      // Запрос к вашему бэкенду
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data && response.data.user && response.data.token) {
        const userData = response.data.user;
        const authToken = response.data.token;
        
        // Сохраняем данные
        setUser(userData);
        setToken(authToken);
        
        // Сохраняем в localStorage
        localStorage.setItem('realme_user', JSON.stringify(userData));
        localStorage.setItem('realme_token', authToken);
        
        console.log('Авторизация успешна:', userData.email);
        return { success: true, user: userData, token: authToken };
      } else {
        throw new Error('Неверный ответ от сервера');
      }
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      
      // Если сервер не доступен, используем демо-режим
      if (error.code === 'ECONNABORTED' || !error.response || serverStatus === 'offline') {
        console.log('Сервер не доступен, используем демо-режим');
        
        // Проверяем демо-пользователей
        const demoUsers = [
          { 
            id: 1, 
            email: 'admin@realme.ru', 
            name: 'Администратор', 
            password: 'admin123',
            role: 'admin',
            phone: '+7 (999) 123-45-67',
            address: 'Москва, ул. Примерная, 123',
            orders: 5,
            cartItems: 2,
            points: 500,
            recentOrders: [
              { id: 'ORD-001', total_amount: 5999000, created_at: '2024-01-15T10:30:00Z', status: 'Доставлен' },
              { id: 'ORD-002', total_amount: 1898000, created_at: '2024-01-10T14:45:00Z', status: 'В обработке' }
            ]
          },
          { 
            id: 2, 
            email: 'user@realme.ru', 
            name: 'Пользователь', 
            password: 'test123',
            role: 'user',
            phone: '+7 (999) 987-65-43',
            address: 'Санкт-Петербург, Невский проспект, 25',
            orders: 3,
            cartItems: 1,
            points: 150,
            recentOrders: [
              { id: 'ORD-003', total_amount: 7999000, created_at: '2024-01-05T14:20:00Z', status: 'В пути' }
            ]
          }
        ];
        
        const demoUser = demoUsers.find(u => u.email === email);
        
        if (!demoUser) {
          throw new Error('Пользователь не найден');
        }
        
        if (demoUser.password !== password) {
          throw new Error('Неверный пароль');
        }
        
        // Убираем пароль из объекта пользователя
        const { password: _, ...userWithoutPassword } = demoUser;
        const demoToken = `demo_jwt_${Date.now()}_${demoUser.id}`;
        
        setUser(userWithoutPassword);
        setToken(demoToken);
        
        localStorage.setItem('realme_user', JSON.stringify(userWithoutPassword));
        localStorage.setItem('realme_token', demoToken);
        
        return { 
          success: true, 
          user: userWithoutPassword, 
          token: demoToken, 
          isDemo: true 
        };
      }
      
      // Если сервер доступен, но ошибка авторизации
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('Неверный email или пароль');
        } else if (error.response.status === 400) {
          throw new Error('Некорректные данные');
        } else {
          throw new Error(error.response.data?.error || 'Ошибка сервера');
        }
      }
      
      throw new Error('Ошибка сети. Проверьте подключение');
    }
  };

  // Функция регистрации
  const register = async (email, password, name) => {
    try {
      console.log('Регистрация пользователя:', email, name);
      
      const userData = {
        email,
        password,
        name,
        phone: '',
        address: ''
      };
      
      const response = await api.post('/auth/register', userData);
      
      if (response.data && response.data.user) {
        // Автоматически логиним после успешной регистрации
        const loginResult = await login(email, password);
        return loginResult;
      } else {
        throw new Error('Неверный ответ от сервера');
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      
      // Демо-режим если сервер не доступен
      if (error.code === 'ECONNABORTED' || !error.response || serverStatus === 'offline') {
        console.log('Сервер не доступен, регистрируем в демо-режиме');
        
        const demoUser = {
          id: Date.now(),
          email,
          name,
          role: 'user',
          phone: '',
          address: '',
          orders: 0,
          cartItems: 0,
          points: 50,
          recentOrders: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        const demoToken = `demo_jwt_${Date.now()}_${demoUser.id}`;
        
        setUser(demoUser);
        setToken(demoToken);
        
        localStorage.setItem('realme_user', JSON.stringify(demoUser));
        localStorage.setItem('realme_token', demoToken);
        
        return { 
          success: true, 
          user: demoUser, 
          token: demoToken, 
          isDemo: true 
        };
      }
      
      if (error.response) {
        if (error.response.status === 409) {
          throw new Error('Пользователь с таким email уже существует');
        } else if (error.response.status === 400) {
          throw new Error('Проверьте введенные данные');
        }
      }
      
      throw new Error('Ошибка регистрации');
    }
  };

  // Функция выхода
  const logout = () => {
    console.log('Выход пользователя:', user?.email);
    
    // Очищаем состояние
    setUser(null);
    setToken(null);
    
    // Очищаем localStorage
    localStorage.removeItem('realme_user');
    localStorage.removeItem('realme_token');
    
    // Можно также вызвать API для выхода на сервере
    // api.post('/auth/logout').catch(console.error);
  };

  // Функция обновления профиля
  const updateProfile = async (updatedData) => {
    try {
      if (!user || !token) {
        throw new Error('Пользователь не авторизован');
      }
      
      // Если демо-режим или сервер не доступен
      if (token.startsWith('demo_jwt') || serverStatus === 'offline') {
        // Для демо-режима просто обновляем локально
        const updatedUser = { 
          ...user, 
          ...updatedData, 
          updated_at: new Date().toISOString() 
        };
        setUser(updatedUser);
        localStorage.setItem('realme_user', JSON.stringify(updatedUser));
        return updatedUser;
      }
      
      // Для реального сервера
      const response = await api.put(`/users/${user.id}`, updatedData);
      
      if (response.data) {
        const updatedUser = { ...user, ...response.data };
        setUser(updatedUser);
        localStorage.setItem('realme_user', JSON.stringify(updatedUser));
        return updatedUser;
      }
      
    } catch (error) {
      console.error('Ошибка обновления профиля:', error);
      
      // Даже если сервер недоступен, обновляем локально
      const updatedUser = { 
        ...user, 
        ...updatedData, 
        updated_at: new Date().toISOString() 
      };
      setUser(updatedUser);
      localStorage.setItem('realme_user', JSON.stringify(updatedUser));
      return updatedUser;
    }
  };

  // Функция проверки авторизации
  const checkAuth = async () => {
    if (!token) return false;
    
    try {
      // Если демо-токен, считаем что авторизован
      if (token.startsWith('demo_jwt')) {
        return true;
      }
      
      // Проверяем токен на сервере
      const response = await api.get('/auth/profile');
      return response.data && response.data.user;
    } catch (error) {
      console.error('Ошибка проверки авторизации:', error);
      return false;
    }
  };

  // Функция для получения заголовков авторизации
  const getAuthHeaders = () => {
    if (token) {
      return { 'Authorization': `Bearer ${token}` };
    }
    return {};
  };

  const value = {
    user,
    token,
    loading,
    serverStatus,
    login,
    register,
    logout,
    updateProfile,
    checkAuth,
    getAuthHeaders,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};