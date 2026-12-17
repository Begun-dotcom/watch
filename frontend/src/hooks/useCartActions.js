import { useDispatch } from 'react-redux';
import { updateQuantity, removeItem, clearCart} from '../store/slices/cartSlice';
import { useNavigate} from 'react-router-dom';
import { watchApi } from '../api/watches';
import { authAPI } from '../api/auth';
import { useAddToCart } from './useAddToCart';

export const useCartActions = (isAuthenticated) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { handleCartCorrection } = useAddToCart(isAuthenticated);

    // ✅ Удаление товара (локально + сервер/localStorage)
    const handleRemoveItem = async (itemId, isQuickBuy) => {
        // 1. Удаляем из Redux
        dispatch(removeItem(itemId));

        // 2. Синхронизируем с сервером или localStorage
        if(isQuickBuy) {
            navigate('/');
            }
        else {
            if (isAuthenticated) {
                try {
                    await authAPI.removeFromCart(itemId);
                    console.log('✅ Товар удалён с сервера');
                } catch (error) {
                    console.error('❌ Ошибка удаления с сервера:', error);
                    }
            } else {
                const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
                const updatedCart = savedCart.filter(item => item.id !== itemId);
                localStorage.setItem('cart', JSON.stringify(updatedCart));
        }
        } 
            
    };

    // ✅ Обновление количества
    const handleUpdateQuantity = async (item, newQuantity) => {
        if (newQuantity < 1) {
            await handleRemoveItem(item.id);
            return;
        }

        const oldQuantity = item.quantity;

        // Оптимистичное обновление
        dispatch(updateQuantity({ id: item.id, quantity: newQuantity }));

        // Гость — только localStorage
        if (!isAuthenticated) {
            const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
            const updatedCart = savedCart.map(i =>
                i.id === item.id ? { ...i, quantity: newQuantity } : i
            );
            localStorage.setItem('cart', JSON.stringify(updatedCart));
            console.log("cart")
            return;
            
        }

        // Авторизованный — сервер с откатом при ошибке
        try {
            await authAPI.updateCartItem(item.id, newQuantity);
            console.log('✅ Количество обновлено на сервере');
        } catch (error) {
            console.error('❌ Ошибка обновления на сервере:', error);
            dispatch(updateQuantity({ id: item.id, quantity: oldQuantity }));
        }
    };

    // ✅ Увеличение
    const handleIncrease = async (item, isQuickBuy) => {
        
        try {
            const stockResponse = await watchApi.getWatchById(item.id);
            const currentStock = stockResponse.stock;
            const currentInCart = item.quantity;

            if (currentInCart >= currentStock) {
                await handleCartCorrection(item, item.id, currentInCart, currentStock);
                return;
            }

            const newQuantity = currentInCart + 1;

            if (item.max_quantity && newQuantity > item.max_quantity) {
                alert(`❌ Доступно только ${item.max_quantity} шт.`);
                return;
            }

            await handleUpdateQuantity(item, newQuantity, isQuickBuy);
        } catch (error) {
            console.error('❌ Ошибка увеличения количества:', error);
            alert('Не удалось обновить количество');
        }
    };

    // ✅ Уменьшение
    const handleDecrease = async (item) => {
        try {
            const stockResponse = await watchApi.getWatchById(item.id);
            const currentStock = stockResponse.stock;
            const currentInCart = item.quantity;

            if (currentInCart > currentStock) {
                await handleCartCorrection(item, item.id, currentInCart, currentStock);
                return;
            }

            if (currentInCart > 1) {
                await handleUpdateQuantity(item, currentInCart - 1);
            } else {
                await handleRemoveItem(item.id);
                
            }
        } catch (error) {
            console.error('❌ Ошибка уменьшения количества:', error);
            alert('Не удалось обновить количество');
        }
    };

    const handleClearCart = async () => {
            // 1. Очищаем Redux
            dispatch(clearCart());
            
            // 2. Если авторизован — очищаем на сервере
            if (isAuthenticated) {
                try {
                    await authAPI.clearCart();
                    console.log('✅ Корзина очищена на сервере');
                } catch (error) {
                    console.error('❌ Ошибка очистки корзины:', error);
                }
            } else {
                // 3. Если гость — очищаем localStorage
                localStorage.removeItem('cart');
            }
        };

    return {
        handleIncrease,
        handleDecrease,
        handleUpdateQuantity,
        handleRemoveItem,
        handleClearCart
    };
};