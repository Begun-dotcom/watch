/**
 * Получить текущее количество товара в корзине
 */
export const getCurrentQuantity = (watchId, cartItems, isAuthenticated, authAPI) => {
    if (isAuthenticated) {
        // Для авторизованных - из Redux (синхронизация с сервером в хуке)
        const existingItem = cartItems.find(item => item.id === watchId);
        return existingItem?.quantity || 0;
    } else {
        // Для гостей - из Redux
        const existingItem = cartItems.find(item => item.id === watchId);
        return existingItem?.quantity || 0;
    }
};

/**
 * Обновить корзину на сервере
 */
export const updateServerCart = async (watchId, currentStock, authAPI) => {
    if (currentStock === 0) {
        await authAPI.removeFromCart(watchId);
        console.log(`🗑️ Товар ${watchId} удалён с сервера`);
    } else {
        await authAPI.updateCartItem(watchId, currentStock);
        console.log(`🔄 Товар ${watchId} обновлён до ${currentStock} на сервере`);
    }
};

/**
 * Обновить localStorage для гостя
 */
export const updateLocalStorage = (watchId, quantity, watch) => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingIndex = savedCart.findIndex(item => item.id === watchId);
    
    if (existingIndex !== -1) {
        if (quantity <= 0) {
            // Удаляем товар
            savedCart.splice(existingIndex, 1);
            console.log(`🗑️ Товар ${watchId} удалён из localStorage`);
        } else {
            // Обновляем количество
            savedCart[existingIndex].quantity = quantity;
            console.log(`🔄 Товар ${watchId} обновлён до ${quantity} в localStorage`);
        }
    } else {
        if (quantity > 0) {
            // Добавляем новый товар
            savedCart.push({
                id: watchId,
                name: watch.model,
                price: watch.price,
                image_url: watch.image_url,
                brand: watch.brand?.name || 'Без бренда',
                quantity: 1,
                maxquantity: quantity
            });
            console.log(`➕ Товар ${watchId} добавлен в localStorage`);
        }
    }
    
    localStorage.setItem('cart', JSON.stringify(savedCart));
};

/**
 * Создать объект товара для корзины
 */
export const createCartItem = (watch, quantity, currentStock) => ({
    id: watch.id,
    name: watch.model,
    price: watch.price,
    image_url: watch.image_url,
    brand: watch.brand?.name || 'Без бренда',
    quantity: quantity || 1,
    maxquantity: currentStock || watch.stock
});

