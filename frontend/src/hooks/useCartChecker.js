import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { profileAPI } from '../api/profile';
import { restoreCart, clearCart } from '../store/slices/cartSlice';
import { normalizeCartItems, showChangesNotifications } from '../utils/cartHelpers';

export const useCartChecker = (isAuthenticated) => {
    const dispatch = useDispatch();
    const [checking, setChecking] = useState(false);
    const [loading, setLoading] = useState(true);
    const [changes, setChanges] = useState(null);

    const checkCartActual = async () => {
        setChecking(true);
        try {
            let response;
            let items = [];
            
            if (isAuthenticated) {
                // Авторизованный
                response = await profileAPI.checkCart();
                items = response.cart?.items || response.items || [];
            } else {
                // Гость
                const localItems = JSON.parse(localStorage.getItem('cart') || '[]');
                response = await profileAPI.checkGuestCart(localItems);
                items = response.items || response.cart?.items || [];
            }
            // Нормализуем и сохраняем
            const normalizedItems = normalizeCartItems(items);
            if (normalizedItems.length > 0) {
                dispatch(restoreCart(normalizedItems));
            } else {
                dispatch(clearCart());
            }
            
            // Для гостей сохраняем в localStorage
            if (!isAuthenticated) {
                localStorage.setItem('cart', JSON.stringify(normalizedItems));
            }
            
            // Показываем уведомления
            showChangesNotifications(response.changes);
            setChanges(response.changes);
            
            return { items: normalizedItems, changes: response.changes };
            
        } catch (error) {
            console.error('❌ Ошибка проверки корзины:', error);
            alert('Не удалось проверить актуальность корзины');
            return null;
        } finally {
            setChecking(false);
            setLoading(false);
        }
    };

    return {
        checkCartActual,
        checking,
        loading,
        changes,
        isCartEmpty: !loading && !checking && false, // можно добавить логику
    };
};

export default useCartChecker;