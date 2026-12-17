import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    items: [],              // Все часы из каталога
    featuredWatches: [],    // Рекомендуемые часы (для главной)
    currentWatch: null,     // Текущий выбранный товар
    loading: false,         // Состояние загрузки
    error: null,            // Ошибка при загрузке
    filters: {
        brand: '',
        min_price: '',
        max_price: '',
        mechanism: '',
    },
    totalPages: 1,
    currentPage: 1,
};

const watchesSlice = createSlice({
    name: 'watches',
    initialState,
    reducers: {
        // Установить все часы
        setWatches: (state, action) => {
            state.items = action.payload;
        },
        
        // Установить рекомендуемые часы
        setFeaturedWatches: (state, action) => {
            state.featuredWatches = action.payload;
        },
        
        // Установить текущий товар
        setCurrentWatch: (state, action) => {
            state.currentWatch = action.payload;
        },
        
        // Установить загрузку
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        
        // Установить ошибку
        setError: (state, action) => {
            state.error = action.payload;
        },
        
        // Обновить фильтры
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        
        // Сбросить фильтры
        resetFilters: (state) => {
            state.filters = {
                brand: '',
                min_price: '',
                max_price: '',
                mechanism: '',
            };
        },
        
        // Установить пагинацию
        setPagination: (state, action) => {
            state.totalPages = action.payload.pages;
            state.currentPage = action.payload.page;
        },
        
        // Очистить все данные
        clearWatches: (state) => {
            state.items = [];
            state.currentWatch = null;
            state.error = null;
        },
    },
});

// Экспортируем actions
export const {
    setWatches,
    setFeaturedWatches,
    setCurrentWatch,
    setLoading,
    setError,
    setFilters,
    resetFilters,
    setPagination,
    clearWatches,
} = watchesSlice.actions;

// Экспортируем reducer
export default watchesSlice.reducer;