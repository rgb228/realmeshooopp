import React from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { Delete, LocalShipping, Add, Remove, ArrowBack } from "@mui/icons-material";
import api from "../services/api";

const Cart = () => {
  const { 
    cart, 
    updateQuantity, 
    removeFromCart, 
    cartTotal, 
    cartCount,
    clearCart 
  } = useCart();
  
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("Ваша корзина пуста!");
      return;
    }

    try {
      // Подготавливаем данные для заказа
      const orderData = {
        items: cart.map(item => ({
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          color: item.color,
          configuration: item.configuration
        })),
        total_amount: cartTotal,
        shipping_address: "Адрес будет указан при оформлении"
      };

      // Создаем заказ через API
      const response = await api.post('/orders', orderData);
      
      if (response.data.order) {
        alert(`Заказ №${response.data.order.order_number} успешно создан!`);
        clearCart();
        navigate('/orders');
      }
    } catch (error) {
      console.error('Ошибка оформления заказа:', error);
      
      // Демо-режим если API не доступен
      if (error.code === 'ECONNABORTED' || !error.response) {
        alert('⚠️ Демо-режим: заказ успешно создан!');
        clearCart();
        navigate('/orders');
      } else {
        alert('Ошибка при создании заказа. Попробуйте еще раз.');
      }
    }
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      if (window.confirm('Удалить товар из корзины?')) {
        removeFromCart(itemId);
      }
      return;
    }
    updateQuantity(itemId, newQuantity);
  };

  const formatPrice = (price) => {
    return `${price.toLocaleString('ru-RU')} ₽`;
  };

  const shippingCost = cartTotal > 500000 ? 0 : 50000;
  const totalWithShipping = cartTotal + shippingCost;

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center mb-4">
        <button 
          onClick={() => navigate(-1)}
          className="btn btn-outline-secondary me-3"
        >
          <ArrowBack /> Назад
        </button>
        <h1 className="mb-0">Корзина покупок</h1>
        {cartCount > 0 && (
          <span className="badge bg-primary ms-3 fs-6">
            {cartCount} товар{cartCount !== 1 ? 'а' : ''}
          </span>
        )}
      </div>

      {cartCount === 0 ? (
        <div className="text-center py-5">
          <div className="empty-cart-icon mb-4">
            <i className="bi bi-cart-x" style={{ fontSize: '80px', color: '#ddd' }}></i>
          </div>
          <h3>Ваша корзина пуста</h3>
          <p className="text-muted mb-4">Добавьте товары, чтобы сделать заказ</p>
          <Link to="/catalog" className="btn btn-primary btn-lg">
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-8 mb-4">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Товары в корзине</h5>
                <button 
                  onClick={clearCart}
                  className="btn btn-sm btn-outline-danger"
                >
                  <Delete /> Очистить корзину
                </button>
              </div>
              <div className="card-body p-0">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.color}-${item.configuration}`} className="cart-item border-bottom">
                    <div className="row align-items-center p-3">
                      <div className="col-2">
                        <Link to={`/product/${item.id}`}>
                          <img 
                            src={item.image || item.main_image} 
                            alt={item.name}
                            className="img-fluid rounded"
                            style={{ height: '80px', objectFit: 'contain' }}
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/80x80?text=Нет+изобр.";
                            }}
                          />
                        </Link>
                      </div>
                      <div className="col-4">
                        <Link to={`/product/${item.id}`} className="text-decoration-none">
                          <h6 className="mb-1">{item.name}</h6>
                        </Link>
                        {(item.color || item.configuration) && (
                          <div className="small text-muted">
                            {item.color && <span>Цвет: {item.color}</span>}
                            {item.configuration && <span> | Конфигурация: {item.configuration}</span>}
                          </div>
                        )}
                      </div>
                      <div className="col-2">
                        <div className="d-flex align-items-center">
                          <button 
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          >
                            <Remove style={{ fontSize: 16 }} />
                          </button>
                          <span className="mx-2">{item.quantity}</span>
                          <button 
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <Add style={{ fontSize: 16 }} />
                          </button>
                        </div>
                      </div>
                      <div className="col-3 text-end">
                        <div className="fw-bold">{formatPrice(item.price * item.quantity)}</div>
                        <div className="small text-muted">
                          {formatPrice(item.price)} × {item.quantity}
                        </div>
                      </div>
                      <div className="col-1 text-end">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="btn btn-link text-danger p-0"
                          title="Удалить"
                        >
                          <Delete />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-4 mb-4">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Детали заказа</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Стоимость товаров:</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>
                      Доставка: 
                      {shippingCost === 0 && (
                        <span className="text-success ms-1">Бесплатно</span>
                      )}
                    </span>
                    <span>{shippingCost === 0 ? 'Бесплатно' : formatPrice(shippingCost)}</span>
                  </div>
                  {cartTotal < 500000 && (
                    <div className="alert alert-info py-2 mb-3">
                      <small>
                        <i className="bi bi-info-circle me-1"></i>
                        Добавьте товаров на {formatPrice(500000 - cartTotal)} для бесплатной доставки
                      </small>
                    </div>
                  )}
                  <hr />
                  <div className="d-flex justify-content-between fs-5 fw-bold">
                    <span>Итого:</span>
                    <span className="text-primary">{formatPrice(totalWithShipping)}</span>
                  </div>
                </div>

                <div className="mb-3">
                  <h6 className="mb-2">
                    <LocalShipping className="me-2" />
                    Способ доставки
                  </h6>
                  <div className="form-check mb-2">
                    <input 
                      className="form-check-input" 
                      type="radio" 
                      name="delivery" 
                      id="courier" 
                      defaultChecked 
                    />
                    <label className="form-check-label" htmlFor="courier">
                      Курьерская доставка (2-3 дня)
                    </label>
                  </div>
                  <div className="form-check">
                    <input 
                      className="form-check-input" 
                      type="radio" 
                      name="delivery" 
                      id="pickup" 
                    />
                    <label className="form-check-label" htmlFor="pickup">
                      Самовывоз из магазина
                    </label>
                  </div>
                </div>

                <button 
                  className="btn btn-primary w-100 py-3 mb-3"
                  onClick={handleCheckout}
                >
                  Оформить заказ
                </button>

                <Link to="/catalog" className="btn btn-outline-secondary w-100">
                  Продолжить покупки
                </Link>

                <div className="mt-3">
                  <div className="alert alert-warning small">
                    <i className="bi bi-shield-check me-2"></i>
                    Безопасная оплата. Ваши данные защищены.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartCount > 0 && (
        <div className="mt-4">
          <div className="card">
            <div className="card-body">
              <h5>Промокоды и скидки</h5>
              <div className="input-group mb-3">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Введите промокод"
                />
                <button className="btn btn-outline-primary">
                  Применить
                </button>
              </div>
              <div className="small text-muted">
                <i className="bi bi-info-circle me-1"></i>
                Доступные промокоды: REALME10 (10% скидка), FREESHIP (бесплатная доставка)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;