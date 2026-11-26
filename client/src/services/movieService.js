import api from './axiosClient';

export const getMovies = async (params = {}) => {
    const res = await api.get('/movies', { params });
    return res.data;
};

export const getTopMovies = async () => {
    const res = await api.get('/movies/top');
    return res.data;
};

export const getMovieById = async (id) => {
    const res = await api.get(`/movies/${id}`);
    return res.data;
};