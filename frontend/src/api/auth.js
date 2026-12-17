import API from './axios';

export const authAPI = {
    // Вход
    login: async (email, password) => {
        const response = await API.post('/user/login', {
            email,
            password
        });
        return response.data;
    },
    
    // Проверка токена
    verify: async () => {
        const response = await API.get('/user/verify');
        return response.data;
    },

    getUser: async () => {
        const response = await API.get('/user/me');
        return response.data;
    },
    updateProfile: async (params) => {
            const response = await API.put("/user/me/update", params);
            return response.data;
        },
    syncCart: async (items) => {
        const response = await API.post('user/cart/sync', items );
        return response;
    },
    getCart: async () => {
        const response = await API.get('user/cart');
        return response.data;
    },

     // ✅ Удалить товар из корзины
    removeFromCart: async (itemId) => {
        const response = await API.delete(`/cart/items/${itemId}`);
        return response.data;
    },

    // ✅ Очистить корзину
    clearCart: async () => {
        const response = await API.delete('/cart/clear');
        return response.data;
    },

    // ✅ Обновить количество товара
    updateCartItem: async (itemId, quantity) => {
        const response = await API.put(`/cart/items/${itemId}`, { quantity });
        return response.data;
    },
    // Выход
    logout: async () => {
        // Если есть API для логаута
        // return await API.post('/api/user/logout');
        return { ok: true };
    },
    register: async (email, password, name) => {
        const response = await API.post('/user/register', {
            email,
            password,
            name,
        });
        return response.data;
    } 
};