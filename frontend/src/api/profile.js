import API from './axios';

export const profileAPI = {
    getUser: async () => {
        const response = await API.get('/user/me');
        return response.data;
    },
    updateProfile: async (params) => {
            const response = await API.put("/user/me/update", params);
            return response.data;
        },

    addCart: async (params) => {
            const response = await API.post('/cart/add_item', params);
            return response.data;
        },

    checkCart: async () => {
        const response = await API.get('/cart/check');
        return response.data;
    },
    
    // ✅ Для гостей - передаём корзину на сервер
    checkGuestCart: async (items) => {
        const response = await API.post('/cart/check-guest', { items });
        return response.data;
    },
};