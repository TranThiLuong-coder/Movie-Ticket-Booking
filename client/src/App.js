import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Home from './components/Home';
import Schedules from './components/Schedules';
import MovieDetail from './components/MovieDetail';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/schedules" element={<Schedules />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route
          path="/account"
          element={
            <div className="min-h-screen bg-[#0e1316] px-5 py-10 text-center text-white">
              <h2 className="text-xl font-bold">Tài khoản của tôi</h2>
              <p className="mt-2 text-gray-400">Trang tài khoản đang được hoàn thiện.</p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;