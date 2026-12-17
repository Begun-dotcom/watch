import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Loader, CheckCircle } from 'lucide-react';
import { authAPI } from '../../../api/auth';
import { useQueryClient } from '@tanstack/react-query';

const RegisterForm = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    useEffect(() => {
        setError('');
    }, [formData]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateForm = () => {
        if (!formData.name.trim()) {
            setError('Введите имя');
            return false;
        }
        if (!formData.email.trim()) {
            setError('Введите email');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError('Введите корректный email');
            return false;
        }
        if (formData.password.length < 6) {
            setError('Пароль должен быть не менее 6 символов');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Пароли не совпадают');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setError('');

        try {
            const data = await authAPI.register(
                formData.email,
                formData.password,
                formData.name
            );

            if (data.token) {
                localStorage.setItem('token', data.token);
                queryClient.setQueryData(['user'], data.user);
                navigate('/');
            } else {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }
        } catch (error) {
            const message = error.response?.data?.detail || 'Ошибка регистрации. Попробуйте позже.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-watch-bg py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full bg-watch-surface rounded-xl shadow-lg p-8 text-center border border-watch-border">
                    <div className="w-16 h-16 bg-watch-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-watch-success" />
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-watch-primary">Регистрация успешна!</h2>
                    <p className="text-watch-text-muted mt-2">
                        Мы отправили письмо для подтверждения на вашу почту.
                    </p>
                    <Link
                        to="/login"
                        className="mt-6 inline-block px-6 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition"
                    >
                        Перейти к входу
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-watch-bg py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-watch-surface rounded-xl shadow-lg p-8 border border-watch-border">
                {/* Заголовок */}
                <div className="text-center mb-8">
                    <div className="text-4xl mb-3">⌚</div>
                    <h2 className="font-serif text-2xl font-bold text-watch-primary">Создать аккаунт</h2>
                    <p className="text-watch-text-muted text-sm mt-1">
                        Зарегистрируйтесь, чтобы начать покупки
                    </p>
                </div>

                {/* Форма */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Имя */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">Имя</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-watch-text-muted" />
                            </div>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Иван Петров"
                                className="block w-full pl-10 pr-3 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">Email</label>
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
                                className="block w-full pl-10 pr-3 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    {/* Пароль */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">Пароль</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-watch-text-muted" />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Минимум 6 символов"
                                className="block w-full pl-10 pr-10 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-watch-text-muted hover:text-watch-primary"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Подтверждение пароля */}
                    <div>
                        <label className="block text-sm font-medium text-watch-primary mb-1">Подтвердите пароль</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-watch-text-muted" />
                            </div>
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Повторите пароль"
                                className="block w-full pl-10 pr-10 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-watch-text-muted hover:text-watch-primary"
                            >
                                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Ошибка */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-watch-danger px-4 py-2.5 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Кнопка регистрации */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <Loader className="w-5 h-5 animate-spin" />
                                Регистрация...
                            </>
                        ) : (
                            'Зарегистрироваться'
                        )}
                    </button>
                    <Link to="/" className="text-watch-text-muted hover:text-watch-primary text-sm">
                                            ← На главную
                    </Link>

                    {/* Уже есть аккаунт */}
                    <p className="text-center text-sm text-watch-text-muted mt-4">
                        Уже есть аккаунт?{' '}
                        <Link
                            to="/login"
                            className="text-watch-accent-dark hover:text-watch-accent font-medium transition"
                        >
                            Войти
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;