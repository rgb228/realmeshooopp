import axios from 'axios';

// Базовый URL вашего бэкенда
const API_BASE_URL = 'http://localhost:5000/api';

// Создаем экземпляр axios с базовыми настройками
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Добавляем интерцептор для обработки токена авторизации
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('realme_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Интерцептор для обработки ошибок
api.interceptors.response.use(
    (response) => {
        console.log(`✅ API Success: ${response.config.method.toUpperCase()} ${response.config.url}`, response.status);
        return response;
    },
    (error) => {
        console.error('❌ API Error:', error.message);

        // Подробная диагностика ошибок
        if (error.code === 'ECONNABORTED') {
            console.error('Таймаут запроса. Проверьте запущен ли сервер на порту 5000');
        } else if (error.code === 'ERR_NETWORK') {
            console.error('Сетевая ошибка. Сервер не запущен или недоступен.');
            console.error('Запустите сервер командой: node server.js в папке realme-shop-backend');
        }

        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Response Data:', error.response.data);
        } else if (error.request) {
            console.error('Нет ответа от сервера:', error.request);
        }

        // Для критических страниц возвращаем демо-данные
        const criticalUrls = ['/products', '/categories'];
        const isCritical = error.config && error.config.url && criticalUrls.some(url => error.config.url.includes(url));

        if (isCritical && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED')) {
            console.log('⚠️ Возвращаем демо-данные для офлайн режима');

            // Возвращаем промис с демо-данными для продуктов
            if (error.config.url.includes('/products')) {
                return Promise.resolve({
                    data: [{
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
                        }
                    ]
                });
            }

            // Возвращаем промис с демо-данными для категорий
            if (error.config.url.includes('/categories')) {
                return Promise.resolve({
                    data: [
                        { id: "smartphone", name: "Смартфоны", icon: "/assets/foto/categoryimage1.png" },
                        { id: "tv", name: "Телевизоры", icon: "/assets/foto/cateogoryimage2.png" },
                        { id: "laptop", name: "Ноутбуки", icon: "/assets/foto/cateogoryimage3.png" },
                        { id: "accessories", name: "Аксессуары", icon: "/assets/foto/categoryimage4.png" }
                    ]
                });
            }
        }

        return Promise.reject(error);
    }
);

// Функции API

// === ПРОДУКТЫ ===
export const getProducts = (params = {}) => api.get('/products', { params });
export const getProductById = (id) => api.get(`/products/${id}`);
export const getProductsByCategory = (categoryId) =>
    api.get('/products', { params: { category: categoryId } });

// === КАТЕГОРИИ ===
export const getCategories = () => api.get('/categories');

// === АВТОРИЗАЦИЯ ===
export const login = (email, password) =>
    api.post('/auth/login', { email, password });

export const register = (userData) =>
    api.post('/auth/register', userData);

export const getProfile = () => api.get('/auth/profile');

// === ЗАКАЗЫ ===
export const createOrder = (orderData) =>
    api.post('/orders', orderData);

export const getOrderHistory = (userId) =>
    api.get(`/orders/user/${userId}`);

export const getOrderById = (orderId) =>
    api.get(`/orders/${orderId}`);

// === КОРЗИНА ===
export const getCart = () => api.get('/cart');
export const addToCart = (productId, quantity = 1) =>
    api.post('/cart', { product_id: productId, quantity });
export const updateCartItem = (productId, quantity) =>
    api.put(`/cart/${productId}`, { quantity });
export const removeFromCart = (productId) =>
    api.delete(`/cart/${productId}`);
export const clearCart = () => api.delete('/cart');

// === ПОЛЬЗОВАТЕЛИ ===
export const updateUserProfile = (userId, userData) =>
    api.put(`/users/${userId}`, userData);

// === ВСПОМОГАТЕЛЬНЫЕ ===
export const checkServerStatus = () =>
    api.get('/health').catch(() => ({ status: 'offline' }));

// Утилита для проверки статуса сервера
export const isServerOnline = async() => {
    try {
        const response = await api.get('/products?_limit=1');
        return response.status === 200;
    } catch {
        return false;
    }
};

// Экспортируем axios инстанс для прямых запросов
export default api;