import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedSeats: [], // danh sách ghế đang chọn: [{ seatId, seatNumber, type, price }]
  maxSeats: 8,       // tối đa 8 ghế theo quy định
};

const seatSlice = createSlice({
  name: 'seat',
  initialState,
  reducers: {
    // chọn hoặc bỏ chọn ghế
    toggleSeat: (state, action) => {
      const seat = action.payload;
      const index = state.selectedSeats.findIndex(
        (s) => s.seatId === seat.seatId
      );

      if (index >= 0) {
        state.selectedSeats.splice(index, 1);
      } else {
        if (state.selectedSeats.length >= state.maxSeats) {
          alert('Bạn chỉ được chọn tối đa 8 ghế cho một lần đặt!');
          return;
        }
        state.selectedSeats.push(seat);
      }
    },
    // hàm xóa danh sách ghế
    clearSeats: (state) => {
      state.selectedSeats = [];
    },
    clearSelectedSeats: (state) => {
      state.selectedSeats = [];
    },
  },
});

export const { toggleSeat, clearSeats, clearSelectedSeats } = seatSlice.actions;
export default seatSlice.reducer;