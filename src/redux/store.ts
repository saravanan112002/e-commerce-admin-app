import { configureStore } from '@reduxjs/toolkit';
import adminAuthSlice from './slices/adminAuthSlice';
import productAdminSlice from './slices/productAdminSlice';
import orderAdminSlice from './slices/orderAdminSlice';
import userAdminSlice from './slices/userAdminSlice';
import themeSlice from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    adminAuth: adminAuthSlice,
    products: productAdminSlice,
    orders: orderAdminSlice,
    users: userAdminSlice,
    theme: themeSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
