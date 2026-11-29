import api from './axiosClient';

export const getShowtimes = async (params = {}) => {
    const res = await api.get('/showtimes', { params });
    return res.data;
};

export const getShowtimeById = async (id) => {
    const res = await api.get(`/showtimes/${id}`);
    return res.data;
};