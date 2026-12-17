import axios from 'axios';
import { store } from '../store/store';
import { queryClient } from '../lib/queryClient';

// Базовые настройки
const baseConfig = {
    baseURL: '/api',
};

// Создаем API для JSON
export const API = axios.create({
    ...baseConfig,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Создаем API для FormData
export const API_FORM = axios.create({
    ...baseConfig,
    headers: {
        'Content-Type': 'multipart/form-data',
    },
});

// Функция для добавления интерсепторов
const setupInterceptors = (instance) => {
    // Request interceptor
    instance.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    // Response interceptor
    instance.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                console.log("8888")
                queryClient.resetQueries();
            }
            return Promise.reject(error);
        }
    );
};

// Применяем интерсепторы к обоим экземплярам
setupInterceptors(API);
setupInterceptors(API_FORM);

export default API;