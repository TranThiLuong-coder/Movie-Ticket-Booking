import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getMovieById } from "../services/movieService";
import { getShowtimes } from "../services/showtimeService";

const getYoutubeEmbedUrl = (url) => {
    if (!url) return "";
    const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : "";
};

const MovieDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [movie, setMovie] = useState(null);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchDetail = async () => {
        try {
            setLoading(true);
            const [movieRes, stRes] = await Promise.all([
            getMovieById(id),
            getShowtimes({ movieId: id }),
            ]);
            if (isMounted) {
            setMovie(movieRes?.data || movieRes);
            const list = Array.isArray(stRes) ? stRes : stRes?.data || stRes?.showtimes || [];
            setShowtimes(list);
            }
        } catch (err) {
            console.error("Lỗi tải chi tiết phim:", err);
        } finally {
            if (isMounted) setLoading(false);
        }
        };
        fetchDetail();
        return () => {
        isMounted = false;
        };
    }, [id]);

    if (loading) {
        return (
        <main className="flex min-h-screen items-center justify-center bg-[#0f1417] text-slate-400">
            Đang tải thông tin phim...
        </main>
        );
    }

    if (!movie) {
        return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0f1417] text-white">
            <p className="text-slate-400">Không tìm thấy phim.</p>
            <Link to="/" className="rounded-lg bg-[#ff7347] px-4 py-2 text-sm font-semibold">
            Về trang chủ
            </Link>
        </main>
        );
    }

    const embedUrl = getYoutubeEmbedUrl(movie.trailer);

    return (
        <main className="min-h-screen bg-[#0f1417] pb-16 text-white">
        <div className="mx-auto max-w-6xl space-y-10 px-4 pt-8 md:px-6">
            <Link to="/" className="inline-block text-xs text-slate-400 hover:text-white">
            ← Quay lại trang chủ
            </Link>

            {/* Thông tin chính */}
            <section className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
                <img
                src={movie.poster}
                alt={movie.title}
                className="aspect-[2/3] w-full rounded-xl border border-white/10 object-cover shadow-xl"
                />
            </div>

            <div className="space-y-5 md:col-span-8">
                <div className="flex flex-wrap items-center gap-3">
                <span className="rounded bg-[#ff7347]/20 px-2.5 py-1 text-xs font-bold text-[#ff7347]">
                    {movie.ageRating || "P"}
                </span>
                <span className="text-xs text-slate-400">
                    Khởi chiếu:{" "}
                    {movie.releaseDate
                    ? new Date(movie.releaseDate).toLocaleDateString("vi-VN")
                    : "Đang cập nhật"}
                </span>
                </div>

                <h1 className="text-3xl font-extrabold sm:text-4xl">{movie.title}</h1>

                <div className="flex flex-wrap gap-2">
                {movie.genres?.map((g) => (
                    <span
                    key={g}
                    className="rounded-md border border-white/10 bg-[#1a2226] px-3 py-1 text-xs text-slate-200"
                    >
                    {g}
                    </span>
                ))}
                <span className="rounded-md border border-white/10 bg-[#1a2226] px-3 py-1 text-xs text-slate-200">
                    {movie.duration} phút
                </span>
                </div>

                <p className="leading-relaxed text-slate-300">{movie.description}</p>

                {/* Suất chiếu của phim */}
                <div className="pt-4">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
                    Suất chiếu hiện có
                </h2>
                {showtimes.length === 0 ? (
                    <p className="text-sm text-slate-400">Hiện chưa có suất chiếu cho phim này.</p>
                ) : (
                    <div className="flex flex-wrap gap-3">
                    {showtimes.map((st) => (
                        <button
                        key={st._id}
                        type="button"
                        onClick={() => navigate(`/booking/${st._id}`)}
                        className="rounded-lg border border-white/10 bg-[#1a2226] px-4 py-2.5 text-left transition hover:border-[#ff7347] hover:bg-[#ff7347]/15"
                        >
                        <div className="text-sm font-bold text-white">
                            {new Date(st.startTime).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            })}
                        </div>
                        <div className="text-[11px] text-slate-400">
                            {new Date(st.startTime).toLocaleDateString("vi-VN")} •{" "}
                            {st.roomId?.name || "Phòng chiếu"}
                        </div>
                        </button>
                    ))}
                    </div>
                )}
                </div>
            </div>
            </section>

            {/* Trailer YouTube nhúng */}
            {embedUrl && (
            <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Official Trailer
                </h2>
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
                <iframe
                    src={embedUrl}
                    title={`Trailer ${movie.title}`}
                    allowFullScreen
                    className="h-full w-full"
                />
                </div>
            </section>
            )}
        </div>
        </main>
    );
};

export default MovieDetail;