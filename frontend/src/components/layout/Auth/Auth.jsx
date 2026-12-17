import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';

import { authAPI } from '../../../api/auth';
import { restoreCart, clearCart } from '../../../store/slices/cartSlice';

function UseAuth() {
    const dispatch = useDispatch();
    const queryClient = useQueryClient();

    // ✅ user живёт в React Query, а не в useState
    const {data: user, isLoading: loading, refetch: checkAuth,
    } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            const token = localStorage.getItem('token');
            if (!token)  return null;

            const response = await authAPI.verify();
            if (!response.valid) {
                localStorage.removeItem('token');
                return null;
            }

            // Загружаем серверную корзину при успешной авторизации
            try {
        await loadServerCart();
            } catch (e) {
                console.error('Корзина не загрузилась:', e);
            }
            return response.user;
        },
        staleTime: 5 * 60 * 1000,    // 5 минут — не дёргаем verify() на каждый переход 
        retry: false,
        
    });

    const isAuthenticated = !!user;

    // ✅ Загрузка корзины (вынесена, чтобы не дублировать)
    const loadServerCart = useCallback(async () => {
        try {
            const response = await authAPI.getCart();
            const cartItems = response?.items || [];

            if (cartItems.length > 0) {
                const items = cartItems.map((item) => ({
                    id: item.watch_id || item.product_id,
                    quantity: item.quantity,
                    name: item.watch?.model || 'Без названия',
                    brand: item.watch?.brand || 'Без бренда',
                    image_url: item.watch?.image_url || '',
                    price: item.price,
                    maxquantity: item?.max_quantity,
                }));
                dispatch(restoreCart(items));
            } else {
                dispatch(clearCart());
            }
        } catch (error) {
            console.error('❌ Ошибка загрузки серверной корзины:', error);
        }
    }, [dispatch]);

    // ✅ Логин
    const login = async (username, password) => {
    try {
        const data = await authAPI.login(username, password);   // { success, token, user }
        if (data.success) {
            localStorage.setItem('token', data.token);
            queryClient.setQueryData(['user'], data.user);   // ← обновляет кэш
            return { success: true, result: data };
        }
        return { success: false, error: data.error || 'Ошибка авторизации' };
    } catch (error) {
        return { success: false, error: error.response?.data?.detail || error.message };
    }
};

    // ✅ Логаут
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
        login,
        checkAuth,   // refetch из useQuery — обновит user из verify()
        logout,
    };
}

export default UseAuth;