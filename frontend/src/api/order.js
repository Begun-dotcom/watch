import API from './axios';

export const orderAPI = {
    createOrder: async (params) => {
            const response = await API.post('/order/', params);
            return response.data;
        } ,
    getOrder: async (id) => {
            const response = await API.get(`/order/get/${id}`);
            return response.data;
        },
    getUserOrder: async () => {
            const response = await API.get(`/order/get`);
            return response.data;
        },

    
};

