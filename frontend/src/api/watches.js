import API from './axios';

export const watchApi = {
    // Вход
    getWatches: async (params = {}) => {
        try {
            const response = await API.get('/watch/', { params });
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },
    getNews: async (params = {}) => {
        try {
        const response = await API.get('/watch/new', { params });
        return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
    }
    },
    getHits: async (params = {}) => {
        try {
        const response = await API.get('/watch/hits', { params });
        return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },
    getCategory: async (params = {}) => {
        try {
        const response = await API.get('/watch/category', { params });
        return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },
    getBrands: async () => {
        try {
            const response = await API.get('/watch/brands');
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },

    getCountry: async () => {
        try {
            const response = await API.get('/watch/countries');
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },

    getStyles: async () => {
        try {
            const response = await API.get('/watch/styles');
            return response.data;
        }catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },
    getMechanisms: async () => {
        try {
            const response = await API.get('/watch/mechanisms');
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },

    getGenders: async () => {
        try {
            const response = await API.get('/watch/genders');
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
    },

    getWatchById: async (id) => {
        try {
            const response = await API.get(`/watch/${id}`);
            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки часов:', error.response?.data || error.message);
            throw error;
        }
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
    
    
};
// Получить список часов с фильтрацией и пагинацией
/* export const getWatches = async (params = {}) => {
    try {
        const response = await API.get('/watch/', { params });
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки часов:', error.response?.data || error.message);
        throw error;
    }
};

export const getNews = async () => {
    try {
        const response = await API.get('/watch/new');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки часов:', error.response?.data || error.message);
        throw error;
    }
};

export const getHits = async (params = {}) => {
    try {
        const response = await API.get('/watch/hits', { params });
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки часов:', error.response?.data || error.message);
        throw error;
    }
};

export const getCategory = async (params = {}) => {
    try {
        const response = await API.get('/watch/category', { params });
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки часов:', error.response?.data || error.message);
        throw error;
    }
};


// Получить часы по ID
export const getWatchById = async (id) => {
    try {
        const response = await API.get(`/watch/${id}`);
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки часов:', error.response?.data || error.message);
        throw error;
    }
};


}; */