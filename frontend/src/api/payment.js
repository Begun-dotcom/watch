import API from './axios';

export const paymentAPI = {
    createPayment: async (params) => {
            const response = await API.post('/payments/create', params);
            return response.data;
        }

    
};