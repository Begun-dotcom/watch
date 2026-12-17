import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Profile from './pages/Profile';
import AdminPanel from './pages/Admin';
import ProtectedRoute from './components/layout/Auth/ProtectedRoute';
import Login from '../src/pages/Login';
import Register from './pages/Register';
import { useDispatch, useSelector } from 'react-redux';
import { restoreCart } from './store/slices/cartSlice';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Catalog from './pages/Catalog';
import About from './pages/About';
import  UseAuth  from './components/layout/Auth/Auth'
import Contacts from './pages/Contacts';

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

function Router() {
    const dispatch = useDispatch();
    const { isAuthenticated } = UseAuth();
    const cart = useSelector((state) => state.cart);

    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                const items = JSON.parse(savedCart);
                if (items && items.length > 0) {
                    dispatch(restoreCart(items));
                }
            } catch (error) {
                console.error('Ошибка восстановления корзины:', error);
            }
        }
    }, [dispatch]);

    useEffect(() => {
        if (!isAuthenticated && cart.items.length > 0) {
            localStorage.setItem('cart', JSON.stringify(cart.items));
        } else if (!isAuthenticated && cart.items.length === 0) {
            localStorage.removeItem('cart');
        }
        // для авторизованного — НЕ трогаем localStorage
    }, [cart.items, isAuthenticated]);

    return (
        <BrowserRouter>
            <ScrollToTop />
            <AppRoutes />
        </BrowserRouter>
    );
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
            <Route path="/register" element={<Register />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/about" element={<About />} />
            <Route path="/contacts" element={<Contacts/>} />
            <Route path="/profile" element={
                <ProtectedRoute requiredRole="user">
                    <Profile />
                </ProtectedRoute>
            } />
            <Route path="/admin" element={
                <ProtectedRoute requiredRole="admin">
                    <AdminPanel />
                </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

const NotFound = () => (
    <div className="min-h-screen flex items-center justify-center bg-watch-bg">
        <div className="text-center">
            <h1 className="font-serif text-6xl font-bold text-watch-text-muted">404</h1>
            <p className="text-watch-text-muted mt-2">Страница не найдена</p>
            <a href="/" className="text-watch-accent-dark hover:underline mt-4 inline-block">На главную</a>
        </div>
    </div>
);

export default Router;
