import { configureStore } from '@reduxjs/toolkit';
import seatReducer from './slices/seatSlice';

export const store = configureStore({
  reducer: {
    seat: seatReducer,
  },
});

export default store;