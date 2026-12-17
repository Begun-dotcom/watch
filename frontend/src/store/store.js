import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';
import watchesReducer from './slices/watchesSlice';


export const store = configureStore({
    reducer: {
        cart: cartReducer,
        watches: watchesReducer,
        
    },
    // ✅ DevTools включены по умолчанию!
});