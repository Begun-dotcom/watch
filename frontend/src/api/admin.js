import { API, API_FORM } from '../api/axios';

export const adminApi = {
    // Вход
    getProducts: async (page = 1, limit = 15) => {
        const response = await API.get('/admin/products', 
            {params: { page, limit }});
        return response.data;
    },
    

    createProduct: async (url, params) => {
        const response = await API_FORM.post(url, params);
        return response.data;
    },

    createProductParams: async (url, params) => {
        const response = await API.post(url, params);
        return response.data;
    },
    
    
    updateProduct: async (url, params) => {
        const response = await API_FORM.put(url, params);
        return response.data;
    },

    updateProductParams: async (url, params) => {
        const response = await API.put(url, params);
        return response.data;
    },
    
    
    deleteProduct: async (url) => {
        const response = await API.delete(url);
        return response.data;
        },

    getOrders: async (params = {}) => {
        try {
            const response = await API.get('/admin/orders', { params });
                return response.data;
            } catch (error) {
                console.error('Ошибка загрузки заказов:', error.response?.data || error.message);
                throw error;
            }
    },
    updateOrderStatus: async (orderId, status) => {
        try {
            const response = await API.put(`/admin/orders/${orderId}`, status);
            return response.data;
        } catch (error) {
            console.error('❌ Ошибка обновления статуса:', error.response?.data || error.message);
            throw error;
        }
    },
    
    cancelOrder: async (orderId, cancel_reason) => {
        try {
            const response = await API.put(`/admin/orders/${orderId}/cancel`, cancel_reason);
            return response.data;
        } catch (error) {
            console.error('❌ Ошибка удаления заказа:', error.response?.data || error.message);
            throw error;
        }
    },
    
};



/* export const getProducts = (params) => API.get('/admin/products', { params });

export const createProduct = (data) => API.post('/admin/watches', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
});

export const updateProduct = (id, data) => API.put(`/admin/watches/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
});

export const deleteProduct = (id) => API.delete(`/admin/watches/${id}`);

export const adminAPI = {
    // Вход
    getProducts: async (params) => {
        const response = await API.get('/admin/products', { params });
        return response.data;
    },
    
    // Проверка токена
    createProduct: async (formData) => {
        const response = await API.post('/admin/watches', 
                formData,);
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
}; */