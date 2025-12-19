// middleware/error.js

// Обработчик ошибок 404
exports.notFound = (req, res, next) => {
    const error = new Error(`Не найден - ${req.originalUrl}`);
    error.status = 404;
    next(error);
};

// Глобальный обработчик ошибок
exports.errorHandler = (err, req, res, next) => {
    const statusCode = err.status || 500;

    res.status(statusCode).json({
        error: {
            message: err.message,
            stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
        },
    });
};

// Обработчик ошибок валидации
exports.validationError = (err, req, res, next) => {
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            error: 'Ошибка валидации',
            details: err.errors
        });
    }
    next(err);
};

// Обработчик ошибок БД
exports.databaseError = (err, req, res, next) => {
    if (err.code === '23505') { // unique_violation
        return res.status(409).json({
            error: 'Конфликт данных',
            message: 'Запись с такими данными уже существует'
        });
    }

    if (err.code === '23503') { // foreign_key_violation
        return res.status(400).json({
            error: 'Ошибка ссылочной целостности',
            message: 'Связанная запись не найдена'
        });
    }

    next(err);
};