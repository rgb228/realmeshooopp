// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware для проверки JWT токена
exports.protect = (req, res, next) => {
    try {
        let token;

        // Проверяем заголовок Authorization
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        // Проверяем токен в cookies (если используется)
        else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        // Если токен не найден
        if (!token) {
            return res.status(401).json({ error: 'Не авторизован. Токен отсутствует.' });
        }

        // Проверяем демо-токен
        if (token.startsWith('demo_jwt_')) {
            // Извлекаем данные из демо-токена
            const parts = token.split('_');
            if (parts.length >= 3) {
                req.user = {
                    userId: parseInt(parts[2]),
                    email: 'demo@user.ru',
                    role: 'user',
                    isDemo: true
                };
                return next();
            }
        }

        // Проверяем JWT токен
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
            next();
        } catch (jwtError) {
            return res.status(401).json({ error: 'Недействительный токен' });
        }

    } catch (error) {
        console.error('Ошибка аутентификации:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// Middleware для проверки роли администратора
exports.admin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Не авторизован' });
    }

    if (req.user.role !== 'admin' && !req.user.isDemo) {
        return res.status(403).json({ error: 'Доступ запрещен. Требуются права администратора.' });
    }

    next();
};

// Middleware для проверки прав доступа к ресурсу пользователя
exports.checkOwnership = (resourceType) => {
    return async(req, res, next) => {
        try {
            const resourceId = req.params.id || req.params.userId;
            const userId = req.user.userId;

            // Админы имеют доступ ко всему
            if (req.user.role === 'admin') {
                return next();
            }

            // Для демо-пользователей разрешаем доступ к их собственным данным
            if (req.user.isDemo && parseInt(resourceId) === userId) {
                return next();
            }

            // Проверяем принадлежность ресурса пользователю
            let query;
            let params;

            switch (resourceType) {
                case 'order':
                    query = 'SELECT user_id FROM orders WHERE id = $1';
                    params = [resourceId];
                    break;
                case 'user':
                    query = 'SELECT id FROM users WHERE id = $1';
                    params = [resourceId];
                    break;
                case 'cart':
                    query = 'SELECT user_id FROM cart_items WHERE id = $1';
                    params = [resourceId];
                    break;
                default:
                    return res.status(400).json({ error: 'Неподдерживаемый тип ресурса' });
            }

            const result = await req.app.locals.pool.query(query, params);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Ресурс не найден' });
            }

            const resourceUserId = result.rows[0].user_id || result.rows[0].id;

            if (resourceUserId !== userId) {
                return res.status(403).json({ error: 'Доступ к этому ресурсу запрещен' });
            }

            next();
        } catch (error) {
            console.error('Ошибка проверки прав доступа:', error);
            res.status(500).json({ error: 'Внутренняя ошибка сервера' });
        }
    };
};

// Middleware для обработки ошибок аутентификации
exports.handleAuthError = (err, req, res, next) => {
    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({ error: 'Недействительный токен' });
    }
    next(err);
};