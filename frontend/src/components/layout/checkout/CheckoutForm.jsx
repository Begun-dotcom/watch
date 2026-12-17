import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart, removeItem, updateQuantity } from '../../../store/slices/cartSlice';
import { orderAPI } from '../../../api/order';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';
import useCartChecker from '../../../hooks/useCartChecker';
import { watchApi } from '../../../api/watches';
import { paymentAPI } from '../../../api/payment';
import { useCartActions } from '../../../hooks/useCartActions';
import Container from '../../common/Container';

const CheckoutForm = ({ isAuthenticated, user }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { items, totalPrice } = useSelector((state) => state.cart);
    const { handleIncrease, handleDecrease, handleRemoveItem } = useCartActions(isAuthenticated);
    console.log("in check", user)
    const queryParams = new URLSearchParams(location.search);
    const quickBuyId = queryParams.get('quick_buy');
    const quickQuantity = parseInt(queryParams.get('quantity')) || 1;

    const isQuickBuy = quickBuyId !== null;
    const [localItems, setLocalItems] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRegisterOffer, setShowRegisterOffer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [checkoutItems, setCheckoutItems] = useState([]);
    const { checkCartActual } = useCartChecker(isAuthenticated);
    const [totalsPrice, setTotalsPrice] = useState(0);
    
    useEffect(() => {
        if (isQuickBuy) return;
        setCheckoutItems(items);
        setTotalsPrice(totalPrice);
    }, [items, totalPrice, isQuickBuy]);

    useEffect(() => {
        const loadItems = async () => {
            setLoading(true);

            if (isQuickBuy) {
                try {
                    const watch = await watchApi.getWatchById(quickBuyId);
                    if (!watch) {
                        alert('Товар не найден');
                        return;
                    }
                    const item = {
                        id: watch.id,
                        name: watch.model || 'Без названия',
                        brand: watch.brand.name || 'Без бренда',
                        image: watch?.image_url || '',
                        price: watch?.price || 0,
                        quantity: quickQuantity,
                        max_quantity: watch.stock
                    };
                    setCheckoutItems([item]);
                    setTotalsPrice(item.price);
                    setLoading(false);
                } catch (error) {
                    console.error('❌ Ошибка загрузки товара:', error);
                    alert('Товар не найден');
                    navigate('/');
                }
            } else {
                checkCartActual()
                setCheckoutItems(items);
                setTotalsPrice(totalPrice);
                setLoading(false);
            }
        };
        loadItems();
    }, [isQuickBuy, quickBuyId, navigate]);

    const pay = [
        { value: 'card', label: '💳 Картой онлайн' },
        { value: 'cash', label: '💰 Наличными курьеру' },
        { value: 'sbp', label: '📱 СБП' },
    ];

    useEffect(() => {
        setLocalItems(items);
    }, [items]);

    const getDeliveryPrice = (method) => {
        const prices = {
            courier: 500,
            pickup: 0,
            post: 300,
        };
        return prices[method] || 0;
    };

    const [formData, setFormData] = useState({
        name: isAuthenticated ? user?.username || '' : '',
        email: isAuthenticated ? user?.email || '' : '',
        phone: isAuthenticated ? user?.phone || '' : '',
        address: isAuthenticated ? user?.address || '' : '',
        delivery_method: 'courier',
        payment_method: 'card',
        comment: '',
        create_account: false,
        password: '',
        delivery_price: 500
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        if (!formData.name.trim()) {
            errors.name = 'Имя обязательно для заполнения';
        }
        if (!formData.email.trim()) {
            errors.email = 'Email обязателен для заполнения';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Введите корректный email';
        }
        if (!formData.phone.trim()) {
            errors.phone = 'Телефон обязателен для заполнения';
        }
        if (formData.delivery_method !== 'pickup' && !formData.address.trim()) {
            errors.address = 'Адрес обязателен для выбранного способа доставки';
        }
        if (formData.create_account && !formData.password) {
            errors.password = 'Пароль обязателен для создания аккаунта';
        }
        if (formData.create_account && formData.password.length < 6) {
            errors.password = 'Пароль должен содержать минимум 6 символов';
        }

        if (Object.keys(errors).length > 0) {
            Object.values(errors).forEach(error => alert(error));
            return;
        }
        setIsSubmitting(true);

        try {
            const orderData = {
                items: checkoutItems.map(item => ({
                    watch_id: item.id,
                    quantity: item.quantity,
                    price: item.price,
                    product_name: item.name,
                    
                })),
                total_price: totalsPrice,
                delivery_price: formData.delivery_price,
                customer: {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    id: user?.id || null
                },
                delivery: {
                    method: formData.delivery_method,
                    address: formData.address,
                },
                payment: {
                    method: formData.payment_method,
                },
                comment: formData.comment,
                create_account: formData.create_account,
                is_quick_buy:isQuickBuy,
                password: formData.password,
            };

            try {
                const orderResponse = await orderAPI.createOrder(orderData);
                const orderId = orderResponse.order_id;
                if (formData.payment_method === 'card' || formData.payment_method === 'sbp') {
                    const paymentResponse = await paymentAPI.createPayment({
                        order_id: orderId,
                        amount: totalsPrice + (formData.delivery_price || 0),
                    });
                    if(!isQuickBuy) {
                        dispatch(clearCart());
                    }
                    
                    window.location.href = paymentResponse.payment_url; /* ПЕРЕХОДИМ НА СТРАНИЦУ С ОПЛАТОЙ */
                    return;
                }
                if (formData.payment_method === 'cash') {
                    navigate(`/order-confirmation/${orderId}`);
                    if(!isQuickBuy) {
                        dispatch(clearCart());
                    }
                    return;
                }

                

                if (!isAuthenticated && orderResponse.account_created) {
                    setShowRegisterOffer(true);
                    alert('✅ Заказ оформлен! Аккаунт создан.');
                } else if (!isAuthenticated) {
                    setShowRegisterOffer(true);
                    alert('✅ Заказ оформлен!');
                } else {
                    navigate(`/order-confirmation/${orderId}`);
                }
            } catch (error) {
                console.log('Ошибка оформления заказа:', error.response?.data?.detail);
                if (error.response?.status == 404) {
                    dispatch(clearCart());
                }
                alert(`❌ ${error.response?.data?.detail || 'Не удалось оформить заказ'}`);
            } finally {
                setIsSubmitting(false);
            }
        } catch (error) {
            console.error('Ошибка оформления заказа:', error);
            alert(`❌ ${error.response?.data?.detail || 'Не удалось оформить заказ'}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            };
            if (name === 'delivery_method') {
                newData.delivery_price = getDeliveryPrice(value);
            }
            return newData;
        });
    };

    const deliveryPrice = formData.delivery_method === 'courier' ? 500 :
        formData.delivery_method === 'post' ? 300 : 0;
    const finalTotal = totalsPrice + deliveryPrice;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-watch-primary mx-auto mb-4"></div>
                    <p className="text-watch-text-muted">Загрузка...</p>
                </div>
            </div>
        );
    }

    if (checkoutItems.length === 0) {
        return (
            <div className="h-200 text-center py-16">
                <p className="text-watch-text-muted">Корзина пуста</p>
                <Link to="/" className="text-watch-accent-dark hover:underline">
                    Перейти в каталог
                </Link>
            </div>
        );
    }

    if (showRegisterOffer && orderId) {
        return (
            <div className="max-w-md mx-auto mt-20 p-8 bg-watch-surface rounded-xl shadow-lg text-center">
                <div className="text-watch-success text-6xl mb-4">🎉</div>
                <h2 className="font-serif text-2xl font-bold mb-2 text-watch-primary">Заказ #{orderId} оформлен!</h2>
                <p className="text-watch-text-muted mb-6">
                    Мы отправили подтверждение на {formData.email}
                </p>

                <div className="bg-watch-bg-alt p-4 rounded-lg mb-6">
                    <h3 className="font-semibold text-watch-primary mb-2">
                        🔐 Хотите отслеживать заказы?
                    </h3>
                    <p className="text-sm text-watch-text-muted mb-4">
                        Создайте аккаунт, и все ваши заказы будут сохранены в истории
                    </p>

                    <label className="flex items-center gap-2 text-sm cursor-pointer text-watch-primary">
                        <input
                            type="checkbox"
                            name="create_account"
                            checked={formData.create_account}
                            onChange={handleChange}
                            className="w-4 h-4 accent-watch-accent"
                        />
                        Создать аккаунт с этим email
                    </label>

                    {formData.create_account && (
                        <input
                            type="password"
                            name="password"
                            placeholder="Придумайте пароль"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full mt-2 px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent"
                        />
                    )}
                </div>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={handleSubmit}
                        disabled={formData.create_account && !formData.password}
                        className="px-6 py-2 bg-watch-accent text-watch-primary font-semibold rounded-lg hover:bg-watch-accent-hover transition disabled:opacity-50"
                    >
                        {isSubmitting ? 'Создаём аккаунт...' : 'Создать аккаунт'}
                    </button>

                    <Link
                        to="/"
                        className="text-watch-accent-dark hover:underline"
                    >
                        На главную
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-14 md:pt-16">
            <Container className="py-5 md:py-7">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Левая колонка - форма */}
                    <div className="lg:col-span-2">
                        <h1 className="px-5 font-serif text-2xl font-bold mb-6 text-watch-primary">
                            {isAuthenticated ? 'Оформление заказа' : 'Оформление заказа (гость)'}
                        </h1>

                        {!isAuthenticated && (
                            <div className="bg-watch-bg-alt p-4 rounded-lg mb-6 flex items-center justify-between border border-watch-border">
                                <span className="text-sm text-watch-primary">
                                    🔑 Уже есть аккаунт?
                                    <Link to="/login" className="ml-1 font-semibold text-watch-accent-dark hover:underline">
                                        Войдите
                                    </Link>
                                    , чтобы не вводить данные заново
                                </span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Контактные данные */}
                            <div className="bg-watch-surface p-6 rounded-xl shadow border border-watch-border">
                                <h2 className="font-serif font-semibold text-lg mb-4 text-watch-primary">Контактные данные</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Имя *"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none"
                                        required
                                    />
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email *"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none"
                                        required
                                    />
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Телефон *"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none"
                                        required
                                    />
                                </div>

                                {!isAuthenticated && (
                                    <div className="mt-4 pt-4 border-t border-watch-border">
                                        <label className="flex items-center gap-2 text-sm text-watch-text-muted">
                                            <input
                                                type="checkbox"
                                                name="create_account"
                                                checked={formData.create_account}
                                                onChange={handleChange}
                                                className="w-4 h-4 accent-watch-accent"
                                            />
                                            Создать аккаунт для отслеживания заказов
                                        </label>
                                        {formData.create_account && (
                                            <input
                                                type="password"
                                                name="password"
                                                placeholder="Пароль (минимум 6 символов)"
                                                value={formData.password}
                                                onChange={handleChange}
                                                className="w-full mt-2 px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent"
                                                minLength={6}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Доставка */}
                            <div className="bg-watch-surface p-6 rounded-xl shadow border border-watch-border">
                                <h2 className="font-serif font-semibold text-lg mb-4 text-watch-primary">Доставка</h2>
                                <div className="space-y-4">
                                    <select
                                        name="delivery_method"
                                        value={formData.delivery_method}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary"
                                    >
                                        <option value="courier">🚚 Курьером (500 ₽)</option>
                                        <option value="pickup">📦 Самовывоз (бесплатно)</option>
                                        <option value="post">📮 Почта (300 ₽)</option>
                                    </select>
                                    <p className="text-sm text-watch-text-muted mt-1">
                                        Стоимость доставки: <span className="font-semibold text-watch-primary">
                                            {formData.delivery_price === 0 ? 'Бесплатно' : `${formData.delivery_price} ₽`}
                                        </span>
                                    </p>
                                    {formData.delivery_method !== 'pickup' && (
                                        <input
                                            type="text"
                                            name="address"
                                            placeholder="Адрес доставки *"
                                            value={formData.address}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent"
                                            required
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Оплата */}
                            <div className="bg-watch-surface p-6 rounded-xl shadow border border-watch-border">
                                <h2 className="font-serif font-semibold text-lg mb-4 text-watch-primary">Способ оплаты</h2>
                                <div className="flex flex-wrap gap-4">
                                    {pay.map((method) => (
                                        <label key={method.value} className="flex items-center gap-2 cursor-pointer text-watch-primary">
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value={method.value}
                                                checked={formData.payment_method === method.value}
                                                onChange={handleChange}
                                                className="accent-watch-accent"
                                            />
                                            {method.label}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Комментарий */}
                            <div className="bg-watch-surface p-6 rounded-xl shadow border border-watch-border">
                                <h2 className="font-serif font-semibold text-lg mb-4 text-watch-primary">Комментарий</h2>
                                <textarea
                                    name="comment"
                                    placeholder="Пожелания к заказу..."
                                    value={formData.comment}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full px-4 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent resize-none"
                                />
                            </div>

                            {/* Кнопка (мобилка) */}
                            
                        </form>
                    </div>

                    {/* Правая колонка - товары */}
                    <div className="lg:col-span-1">
                            <div className="bg-watch-surface p-6 rounded-xl shadow-lg sticky top-24 border border-watch-border">
                                <h3 className="font-serif font-bold text-lg mb-4 text-watch-primary">Ваш заказ</h3>

                                <div className="space-y-4 max-h-96 overflow-y-auto">
                                    {checkoutItems.map((item) => (
                                        <div key={item.id} className="flex gap-3 pb-4 border-b border-watch-border">
                                            <img
                                                src={item.image || '/placeholder.jpg'}
                                                alt={item.name}
                                                className="w-20 h-20 object-cover rounded-lg bg-watch-bg-alt"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-sm truncate text-watch-primary">{item.name}</p>

                                                {item.old_price && (
                                                    <div className="flex items-center justify-between mt-1">
                                                        <span className="text-watch-text-muted text-sm">
                                                            Старая цена: {(item.old_price).toLocaleString()} ₽
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="text-watch-text-muted text-sm">
                                                        {(item.price * item.quantity).toLocaleString()} ₽
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDecrease(item)}
                                                        disabled={isQuickBuy}
                                                        className={`p-1 border border-watch-border rounded transition text-watch-primary ${
                                                            isQuickBuy ? 'invisible' : 'hover:bg-watch-bg-alt'
                                                        }`}
                                                    >
                                                        <FiMinus className="w-3 h-3" />
                                                    </button>
                                                    <span className="w-6 text-center text-sm font-medium text-watch-primary">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleIncrease(item)}
                                                        disabled={isQuickBuy || item.quantity >= item.maxquantity}
                                                        className={`p-1 border border-watch-border rounded transition text-watch-primary ${
                                                            isQuickBuy ? 'invisible' : 'hover:bg-watch-bg-alt'
                                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                    >
                                                        <FiPlus className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveItem(item.id, isQuickBuy)}
                                                        className="ml-auto p-1 text-watch-danger hover:bg-red-50 rounded transition"
                                                    >
                                                        <FiTrash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {item.discount > 0 && (
                                                    <span className="text-xs text-watch-success">
                                                        Скидка: {item.discount}%
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-4 pt-4 border-t border-watch-border space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-watch-text-muted">Товары ({checkoutItems.length} шт.)</span>
                                        <span className="text-watch-primary">{totalsPrice.toLocaleString()} ₽</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-watch-text-muted">Доставка</span>
                                        <span className={deliveryPrice > 0 ? 'text-watch-primary' : 'text-watch-success'}>
                                            {deliveryPrice > 0 ? `${deliveryPrice.toLocaleString()} ₽` : 'Бесплатно'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-watch-border">
                                        <span className="text-watch-primary">Итого</span>
                                        <span className="text-watch-accent-dark">{finalTotal.toLocaleString()} ₽</span>
                                    </div>
                                </div>

                                {/* ✅ Кнопка одна, видна на всех экранах — под итогами */}
                                <button
                                    type="submit"
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="w-full mt-4 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary rounded-lg transition disabled:opacity-50 text-lg font-semibold"
                                >
                                    {isSubmitting ? 'Оформление...' : 'Оформить заказ'}
                                </button>

                                <div className="mt-4 pt-4 border-t border-watch-border text-xs text-watch-text-muted space-y-1">
                                    <p>✅ Гарантия качества</p>
                                    <p>🔄 Возврат в течение 14 дней</p>
                                    <p>🔒 Безопасная оплата</p>
                                </div>
                            </div>
                        </div>
                </div>
            </Container>
        </div>
    );
};

export default CheckoutForm;