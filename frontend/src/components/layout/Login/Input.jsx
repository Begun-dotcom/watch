import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Loader } from 'lucide-react';

import { useSelector, useDispatch } from 'react-redux';
import { authAPI } from '../../../api/auth';
import { clearCart, restoreCart } from '../../../store/slices/cartSlice';

const Login = ({ isAuthenticated, user, login }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [rememberMe, setRememberMe] = useState(false);

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    useEffect(() => {
        if (isAuthenticated && user) {
            if (user.role === 'user') {
                navigate('/profile');
            } else {
                navigate('/admin');
            }
        }
    }, [isAuthenticated, user, navigate]);

    useEffect(() => {
        setError('');
    }, [formData]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            setLoading(false);
            setError('Заполните все поля!');
            return;
        }
        if (!isValidEmail(formData.email)) {
            setError('Введите корректный email (например: user@mail.ru)');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const data = await login(formData.email, formData.password);
            if (data.success) {
                const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
                console.log('📦 Локальная корзина:', localCart);
                if (localCart.length > 0) {
                    await authAPI.syncCart(localCart);
                    console.log('✅ Корзина синхронизирована с сервером');
                    localStorage.removeItem('cart');
                    dispatch(clearCart());
                }
                try {
                    const cartResponse = await authAPI.getCart();
                    console.log('📦 Корзина с сервера:', cartResponse.data);
                    if (cartResponse.data && cartResponse.data.length > 0) {
                        const serverCart = cartResponse.data.map(item => ({
                            id: item.watch_id || item.product_id,
                            quantity: item.quantity,
                            price: item.price,
                        }));
                        dispatch(restoreCart(serverCart));
                        console.log('✅ Корзина восстановлена с сервера');
                    }
                } catch (cartError) {
                    console.error('Ошибка получения корзины:', cartError);
                }
                if (rememberMe) {
                    localStorage.setItem('remember', 'true');
                }
                if (data.result.user.role == 'admin') {
                    setLoading(false);
                    navigate('/admin');
                } else {
                    setLoading(false);
                    navigate('/');
                }
            } else {
                setError(data.error);
                setLoading(false);
            }
        } catch (error) {
            const message = error.response?.data?.detail || 'Ошибка входа. Попробуйте позже.';
            setError(message);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-watch-bg py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-watch-surface rounded-xl shadow-lg p-8 border border-watch-border">
                {/* Заголовок */}
                <div className="text-center mb-8">
                    <div className="text-4xl mb-3">⌚</div>
                    <h2 className="font-serif text-2xl font-bold text-watch-primary">Вход в аккаунт</h2>
                    <p className="text-watch-text-muted text-sm mt-1">
                        Войдите, чтобы продолжить покупки
                    </p>
                </div>

                {/* Форма */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email / Логин */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">
                            Email
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-watch-text-muted" />
                            </div>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@mail.ru"
                                className={`block w-full pl-10 pr-3 py-2.5 border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition ${
                                    formData.email && !isValidEmail(formData.email)
                                        ? 'border-watch-danger'
                                        : 'border-watch-border'
                                }`}
                            />
                        </div>
                        {formData.email && !isValidEmail(formData.email) && (
                            <p className="text-watch-danger text-xs mt-1">
                                Введите корректный email
                            </p>
                        )}
                    </div>

                    {/* Пароль */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">
                            Пароль
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-watch-text-muted" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="block w-full pl-10 pr-10 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-watch-text-muted hover:text-watch-primary"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-5 w-5" />
                                ) : (
                                    <Eye className="h-5 w-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    

                    {/* Ошибка */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-watch-danger px-4 py-2.5 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Кнопка входа */}
                    <button
                        type="submit"
                        className="w-full py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader className="w-5 h-5 animate-spin" />
                                Вход...
                            </>
                        ) : (
                            'Войти'
                        )}
                    </button>
                    <Link to="/" className="text-watch-text-muted hover:text-watch-primary text-sm">
                        ← На главную
                    </Link>

                    {/* Регистрация */}
                    <p className="text-center text-sm text-watch-text-muted mt-4">
                        Нет аккаунта?{' '}
                        <Link
                            to="/register"
                            className="text-watch-accent-dark hover:text-watch-accent font-medium transition"
                        >
                            Зарегистрироваться
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;