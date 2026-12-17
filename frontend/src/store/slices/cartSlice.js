import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    items: [],
    totalQuantity: 0,
    totalPrice: 0,
    isOpen: false,
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItem: (state, action) => {
            const existingItem = state.items.find(item => item.id === action.payload.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.items.push({ ...action.payload, quantity: 1 });
            }
            state.totalQuantity += 1;
            state.totalPrice += action.payload.price;
        },
        removeItem: (state, action) => {
            const item = state.items.find(item => item.id === action.payload);
            if (item) {
                state.totalQuantity -= item.quantity;
                state.totalPrice -= item.price * item.quantity;
                state.items = state.items.filter(item => item.id !== action.payload);
            }
        },
        updateQuantity: (state, action) => {
            const { id, quantity } = action.payload;
            const item = state.items.find(item => item.id === id);
            if (item && quantity > 0) {
                const quantityDiff = quantity - item.quantity;
                state.totalQuantity += quantityDiff;
                state.totalPrice += item.price * quantityDiff;
                item.quantity = quantity;
            }
        },
        toggleCart: (state) => {
            state.isOpen = !state.isOpen;
        },
        clearCart: (state) => {
            state.items = [];
            state.totalQuantity = 0;
            state.totalPrice = 0;
        },
        // ✅ restoreCart
        restoreCart: (state, action) => {
            const items = action.payload || [];
            state.items = items;
            state.totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        },
        
    },
});

export const { 
    addItem, 
    removeItem, 
    updateQuantity, 
    toggleCart, 
    clearCart,
    restoreCart, 
    setCart
} = cartSlice.actions;

export default cartSlice.reducer;