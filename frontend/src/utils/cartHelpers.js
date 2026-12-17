export const normalizeCartItems = (cartItems) => {
    
    if (!cartItems || !Array.isArray(cartItems)) return [];
    
    return cartItems.map(item => ({
        id: item.watch_id || item.product_id || item.id,
        quantity: item.quantity || 0,
        name: item.watch?.model || item.product_name || item.name || 'Без названия',
        brand: item.watch?.brand || item.brand || 'Без бренда',
        image_url: item.watch?.image_url || item.image_url || '',
        old_price: item.old_price || null,
        price: item.price || 0,
        maxquantity: item.max_quantity || item.stock || item.quantity || 999,
        // Сохраняем оригинальные данные для отслеживания изменений
        _original: item
    }));
};

/**
 * Обновляет корзину в Redux и localStorage
 */
export const updateCart = (items, dispatch, isAuthenticated) => {
    const normalizedItems = normalizeCartItems(items);
    
    if (normalizedItems.length > 0) {
        dispatch(restoreCart(normalizedItems));
        console.log('✅ Корзина обновлена:', normalizedItems.length, 'товаров');
    } else {
        dispatch(clearCart());
        console.log('🗑️ Корзина очищена');
    }
    
    // Для гостей сохраняем в localStorage
    if (!isAuthenticated) {
        localStorage.setItem('cart', JSON.stringify(normalizedItems));
    }
    
    return normalizedItems;
};

/**
 * Показывает уведомления об изменениях
 */
export const showChangesNotifications = (changes) => {
    if (!changes) return;
    
    // Изменения количества
    if (changes.stock_corrected?.length > 0) {
        changes.stock_corrected.forEach(item => {
            const message = item.new_quantity === 0
                ? `⚠️ Товар "${item.name}" закончился на складе и удалён из корзины`
                : `⚠️ Количество товара "${item.name}" скорректировано до ${item.new_quantity} шт.`;
            alert(message);
        });
    }
    
    // Изменения цены
    if (changes.price_changed?.length > 0) {
        changes.price_changed.forEach(item => {
            alert(`💰 Цена товара "${item.name}" изменилась: ${item.old_price} → ${item.new_price} ₽`);
        });
    }
    
    // Удалённые товары
    if (changes.removed?.length > 0) {
        changes.removed.forEach(item => {
            alert(`❌ Товар "${item.name}" больше не доступен и удалён из корзины`);
        });
    }
};