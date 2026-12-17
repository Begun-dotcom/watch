import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addItem, removeItem, updateQuantity } from '../store/slices/cartSlice';
import { watchApi } from '../api/watches';
import { authAPI } from '../api/auth';
import { profileAPI } from '../api/profile';
import {updateServerCart,updateLocalStorage,createCartItem,} from '../utils/cartUtils';

export const useAddToCart = (isAuthenticated) => {
    const dispatch = useDispatch();
    const cartItems = useSelector((state) => state.cart.items);
    const [isAddingToCart, setIsAddingToCart] = useState(false);

    // 1️⃣ Функция: Коррекция корзины (currentInCart > currentStock)
    const handleCartCorrection = async (watch, watchId, currentInCart, currentStock) => {
        console.log(`⚠️ Коррекция: в корзине ${currentInCart}, на складе ${currentStock}`);

        // Обновляем Redux
        if (currentStock === 0) {
            dispatch(removeItem(watchId));
        } else {
            dispatch(updateQuantity({ id: watchId, quantity: currentStock }));
        }
        // Обновляем сервер (для авторизованных)
        if (isAuthenticated) {
            try {
                await updateServerCart(watchId, currentStock, authAPI);
            } catch (error) {
                console.error('❌ Ошибка обновления корзины на сервере:', error);
                // Откатываем Redux
                if (currentStock === 0) {
                    dispatch(addItem(createCartItem(watch, 1, watch.stock)));
                } else {
                    dispatch(updateQuantity({ id: watchId, quantity: currentInCart }));
                }
                alert('❌ Не удалось обновить корзину на сервере', 'error');
                return;
            }
        }

        // Обновляем localStorage (для гостей)
        if (!isAuthenticated) {
            updateLocalStorage(watchId, currentStock, watch);
        }

        alert(`⚠️ Количество товара скорректировано до ${currentStock} шт.`, 'warning');
    };

    // 2️⃣ Функция: Добавление для авторизованного
    const handleAuthAdd = async (watch, watchId, currentStock) => {
        try {
            await profileAPI.addCart({
                watch_id: watchId,
                quantity: 1,
                price: watch.price,
            });

            dispatch(addItem(createCartItem(watch, 1, currentStock)));
            alert('✅ Товар добавлен в корзину', 'success');
            
        } catch (error) {
            console.error('❌ Ошибка добавления в корзину:', error);
            alert('❌ Не удалось добавить товар', 'error');
        }
    };

    // 3️⃣ Функция: Добавление для гостя
    const handleGuestAdd = (watch, watchId, newQuantity, currentStock) => {
        try {
            // Обновляем Redux
            const existingItem = cartItems.find(item => item.id === watchId);
            if (existingItem) {
                dispatch(updateQuantity({ id: watchId, quantity: newQuantity }));
            } else {
                dispatch(addItem(createCartItem(watch, 1, currentStock)));
            }

            // Обновляем localStorage
            updateLocalStorage(watchId, newQuantity, watch);
            
            alert('✅ Товар добавлен в корзину', 'success');
            
        } catch (error) {
            console.error('❌ Ошибка:', error);
            alert('❌ Не удалось добавить товар', 'error');
        }
    };

    // 4️⃣ Основная функция
    const handleAddToCart = async (watch, e) => {
        e?.preventDefault();
        e?.stopPropagation();
        if (isAddingToCart) return;

        const watchId = watch.id;
        setIsAddingToCart(true);

        try {
            // 1. Получаем актуальный остаток
            const stockResponse = await watchApi.getWatchById(watchId);
            const currentStock = stockResponse.stock;

            // 2. Получаем текущее количество в корзине
            let currentInCart = 0;
            
            if (isAuthenticated) {
                try {
                    const cartResponse = await authAPI.getCart();
                    const serverItem = cartResponse.items?.find(item => item.watch_id === watchId);
                    currentInCart = serverItem?.quantity || 0;
                } catch (error) {
                    console.error('❌ Ошибка получения корзины:', error);
                    const existingItem = cartItems.find(item => item.id === watchId);
                    currentInCart = existingItem?.quantity || 0;
                }
            } else {
            // Для гостей - из Redux
                const existingItem = cartItems.find(item => item.id === watchId);

                currentInCart = existingItem?.quantity || 0;
            }
            
            // 3. СЛУЧАЙ 1: В корзине БОЛЬШЕ, чем на складе
            if (currentInCart > currentStock) {
                await handleCartCorrection(watch, watchId, currentInCart, currentStock);
                setIsAddingToCart(false);
                return;
            }

            // 4. СЛУЧАЙ 2: В корзине СТОЛЬКО ЖЕ, сколько на складе
            if (currentInCart === currentStock) {
                alert(`❌ На складе осталось только ${currentStock} шт.`, 'error');
                dispatch(updateQuantity({ id: watchId, stock: currentStock }));
                setIsAddingToCart(false);
                return;
            }

                // 5. СЛУЧАЙ 3: Можно добавить
            const newQuantity = currentInCart + 1;

            // 6. АВТОРИЗОВАННЫЙ
            if (isAuthenticated) {
                await handleAuthAdd(watch, watchId, currentStock);
                
            } else {
                handleGuestAdd(watch, watchId, newQuantity, currentStock);
            }

        } catch (error) {
            console.error('❌ Ошибка проверки остатка:', error);
            alert('❌ Не удалось проверить наличие товара', 'error');
        } finally {
            setIsAddingToCart(false);
        }
    };

    return {
        handleAddToCart,
        isAddingToCart,
        handleCartCorrection,
    };
};
