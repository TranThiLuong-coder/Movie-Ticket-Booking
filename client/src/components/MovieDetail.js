import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// Đổi lại thành '../api/axios' nếu nhóm bạn đặt cấu hình axios ở src/api/axios.js
import axiosClient from '../services/axiosClient';

const getYoutubeEmbedUrl = (url) => {
    if (!url || typeof url !== 'string') return '';
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}` : '';
};

const MovieDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [movie, setMovie] = useState(null);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;

        const fetchMovieData = async () => {
        try {
            setLoading(true);
            setError('');

            const movieRes = await axiosClient.get(`/movies/${id}`);
            const payload = movieRes?.data;
            const movieData = payload?.movie || payload?.data?.movie || payload?.data || payload;

            if (!movieData || !movieData._id) {
            throw new Error('Không tìm thấy thông tin phim');
            }

            let showtimeData = Array.isArray(payload?.showtimes) ? payload.showtimes : [];
            if (showtimeData.length === 0) {
                try {
                    const stRes = await axiosClient.get(`/showtimes?movieId=${id}`);
                    const rawSt = stRes?.data?.showtimes || stRes?.data?.data || stRes?.data || stRes;
                    showtimeData = Array.isArray(rawSt) ? rawSt : [];
                } catch {
                    showtimeData = [];
                }
            }

            if (isMounted) {
            setMovie(movieData);
            setShowtimes(showtimeData);
            }
        } catch (err) {
            if (isMounted) {
            setError(err?.response?.data?.message || err.message || 'Lỗi tải chi tiết phim');
            }
        } finally {
            if (isMounted) {
            setLoading(false);
            }
        }
        };

        if (id) {
        fetchMovieData();
        }

        return () => {
        isMounted = false;
        };
    }, [id]);

    if (loading) {
        return (
        <div className="min-h-screen bg-[#0e1316] text-gray-300 flex items-center justify-center">
            Đang tải thông tin phim...
        </div>
        );
    }

    if (error || !movie) {
        return (
        <div className="min-h-screen bg-[#0e1316] text-white flex flex-col items-center justify-center px-4">
            <p className="text-red-400 font-semibold mb-4">{error || 'Không tìm thấy phim'}</p>
            <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-[#f9734b] hover:bg-[#e55e36] rounded-lg font-bold text-sm"
            >
            Quay lại trang chủ
            </button>
        </div>
        );
    }

    const embedUrl = getYoutubeEmbedUrl(movie.trailer);
    const isComingSoon = movie.status === 'COMING_SOON';
    const releaseDateStr = movie.releaseDate
        ? new Date(movie.releaseDate).toLocaleDateString('vi-VN')
        : 'Đang cập nhật';

    return (
        <div className="min-h-screen bg-[#0e1316] text-white py-8 px-4">
        <div className="max-w-5xl mx-auto">
            <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 text-sm text-gray-400 hover:text-[#f9734b] transition-colors"
            >
            ← Quay lại
            </button>

            {/* Thông tin chính của phim */}
            <div className="bg-[#182026] rounded-2xl p-6 flex flex-col md:flex-row gap-6 border border-[#26313a]">
            <img
                src={movie.poster || 'https://placehold.co/300x450/182026/9ca3af?text=No+Poster'}
                alt={movie.title}
                className="w-full md:w-64 h-96 object-cover rounded-xl shrink-0"
            />

            <div className="flex-1 flex flex-col justify-between">
                <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#f9734b]/20 text-[#f9734b] border border-[#f9734b]/40 text-xs font-bold">
                    {movie.ageRating || 'P'}
                    </span>
                    <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                        isComingSoon
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                    >
                    {isComingSoon ? 'Sắp chiếu' : 'Đang chiếu'}
                    </span>
                </div>

                <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">
                    {movie.title}
                </h1>

                <div className="space-y-1.5 text-sm text-gray-300 mb-4">
                    <p>
                    <span className="text-gray-400">Thể loại: </span>
                    {movie.genres?.join(', ') || 'Đang cập nhật'}
                    </p>
                    <p>
                    <span className="text-gray-400">Thời lượng: </span>
                    {movie.duration} phút
                    </p>
                    <p>
                    <span className="text-gray-400">Ngày khởi chiếu: </span>
                    {releaseDateStr}
                    </p>
                </div>

                <p className="text-sm text-gray-300 leading-relaxed">
                    {movie.description || 'Chưa có mô tả cho phim này.'}
                </p>
                </div>

                {!isComingSoon && (
                <div className="mt-6">
                    <button
                    type="button"
                    onClick={() => navigate(`/schedules?movieId=${movie._id}`)}
                    className="px-6 py-3 bg-[#f9734b] hover:bg-[#e55e36] text-white font-bold rounded-xl text-sm transition-colors"
                    >
                    Đặt vé ngay
                    </button>
                </div>
                )}
            </div>
            </div>

            {/* Trailer YouTube */}
            {embedUrl && (
            <div className="mt-8 bg-[#182026] rounded-2xl p-6 border border-[#26313a]">
                <h2 className="text-lg font-bold mb-4 text-white">Trailer chính thức</h2>
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                <iframe
                    src={embedUrl}
                    title={`Trailer ${movie.title}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
                </div>
            </div>
            )}

            {/* Suất chiếu hiện có của phim */}
            {!isComingSoon && (
            <div className="mt-8 bg-[#182026] rounded-2xl p-6 border border-[#26313a]">
                <h2 className="text-lg font-bold mb-4 text-white">Suất chiếu hiện có</h2>
                {showtimes.length === 0 ? (
                <p className="text-sm text-gray-400">Hiện chưa có suất chiếu cho phim này.</p>
                ) : (
                <div className="flex flex-wrap gap-3">
                    {showtimes.map((st) => {
                    const start = new Date(st.startTime);
                    const timeLabel = start.toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                    });
                    const dateLabel = start.toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                    });
                    return (
                        <button
                        key={st._id}
                        type="button"
                        onClick={() => navigate(`/booking/${st._id}`)}
                        className="px-4 py-2.5 rounded-xl bg-[#242f36] hover:bg-[#f9734b] text-white border border-[#33414a] transition-colors text-left"
                        >
                        <div className="font-bold text-sm">{timeLabel}</div>
                        <div className="text-xs text-gray-300">
                            {dateLabel} • {st.roomId?.name || 'Phòng chiếu'}
                        </div>
                        </button>
                    );
                    })}
                </div>
                )}
            </div>
            )}
        </div>
        </div>
    );
};

export default MovieDetail;