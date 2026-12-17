import { useState, useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { authAPI } from '../../../api/auth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { restoreCart, clearCart } from '../../../store/slices/cartSlice';


function firstAuth() {
    const dispatch = useDispatch();
    const queryClient = useQueryClient();

    const loadLocalCart = useCallback(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                const items = JSON.parse(savedCart);
                if (items && items.length > 0) {
                    dispatch(restoreCart(items));
                    console.log('✅ Загружена локальная корзина');
                }
            } catch (error) {
                console.error('Ошибка загрузки локальной корзины:', error);
            }
        }
    }, [dispatch]);

    const loadServerCart = useCallback(async () => {
        try {
            const response = await authAPI.getCart();
            const cartItems = response?.items || [];
            console.log('📦 cartItems:', cartItems);
            
            if (cartItems.length > 0) {
                const items = cartItems.map(item => ({
                    id: item.watch_id || item.product_id,
                    quantity: item.quantity,
                    name: item.watch?.model || 'Без названия',
                    brand: item.watch?.brand || 'Без бренда',
                    image_url: item.watch?.image_url || '',
                    price: item.price,
                    maxquantity: item?.max_quantity
                }));
                console.log('📦 Сохраняемые items:', items);
                dispatch(restoreCart(items));
                console.log('✅ Загружена серверная корзина');
            } else {
                 dispatch(clearCart());
            }
        } catch (error) {
            console.error('❌ Ошибка загрузки серверной корзины:', error);
        }
    }, [dispatch]);

    const { data: user = null, isLoading: loading, refetch: checkAuth } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            const token = localStorage.getItem('token');
            console.log('🔄 Проверка авторизации...');
            if (!token) {
                console.log('❌ Токена нет → загружаем локальную корзину');
                return null;
            }

            const response = await authAPI.verify();
            if (!response.valid) {
                console.warn('⚠️ Токен невалидный');
                localStorage.removeItem('token');
                return null;
            }

            return response.user;
        },
        staleTime: 5 * 60 * 1000,
        retry: false,
        
    });
    console.log("in first", user)

    const isAuthenticated = !!user;

    useEffect(() => {
        if (user) {
            loadServerCart();   // авторизован — серверная корзина
        } else {
            loadLocalCart();    // гость — локальная корзина
        }
    }, [user, loadServerCart, loadLocalCart]);

    const logout = useCallback(() => {
        queryClient.setQueryData(['user'], null);
        dispatch(clearCart());
        localStorage.removeItem('token');
        localStorage.removeItem('remember');
        console.log('👋 Пользователь вышел');
    }, [dispatch, queryClient]);


    return {
        isAuthenticated,
        user,
        loading,
        logout,
        loadServerCart,
        checkAuth,   // refetch из useQuery — обновит user из verify()
    };
}

export default firstAuth;