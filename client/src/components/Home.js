import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MovieCard from "./movie/MovieCard";
import { getMovies } from "../services/movieService";
import useDebounce from "../hooks/useDebounce";

const getYoutubeEmbedUrl = (url) => {
    if (!url) return "";
    const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : url;
};

const Home = () => {
    const [allMovies, setAllMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("ALL");
    const [activeTab, setActiveTab] = useState("NOW_SHOWING");
    const [trailerUrl, setTrailerUrl] = useState(null);

    const debouncedSearch = useDebounce(search, 200);

    // Tải toàn bộ phim 1 lần khi vào trang để tìm kiếm & lọc tức thì, không nhấp nháy/nhảy trang
    useEffect(() => {
        let isMounted = true;
        const fetchAll = async () => {
            try {
                setLoading(true);
                const res = await getMovies();
                const list = Array.isArray(res) ? res : res?.data || res?.movies || [];
                if (isMounted) setAllMovies(list);
            } catch (err) {
                console.error("Lỗi tải danh sách phim:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        fetchAll();
        return () => {
            isMounted = false;
        };
    }, []);

    const heroNowShowing = allMovies.filter((m) => m.status === "NOW_SHOWING");
    const featuredMovie = heroNowShowing[0] || allMovies[0];
    const topMovies = heroNowShowing.slice(0, 2);
    const allGenres = ["ALL", ...new Set(allMovies.flatMap((m) => m.genres || []))];

    const filteredMovies = useMemo(() => {
        const keyword = debouncedSearch.trim().toLowerCase();
        return allMovies.filter((m) => {
            const matchTitle = !keyword || (m.title || "").toLowerCase().includes(keyword);
            const matchGenre = selectedGenre === "ALL" || (m.genres || []).includes(selectedGenre);
            return matchTitle && matchGenre;
        });
    }, [allMovies, debouncedSearch, selectedGenre]);

    const nowShowing = filteredMovies.filter((m) => m.status === "NOW_SHOWING");
    const comingSoon = filteredMovies.filter((m) => m.status === "COMING_SOON");
    const displayedMovies = activeTab === "NOW_SHOWING" ? nowShowing : comingSoon;

    return (
        <main className="min-h-screen bg-[#0f1417] pb-16 text-white">
        {/* 1. HERO SECTION - PHIM NỔI BẬT */}
        {featuredMovie && (
            <section className="border-b border-white/10 bg-[#151c20]">
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 md:grid-cols-12 md:px-6 lg:py-14">
                <div className="space-y-5 md:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#ff7347]">
                    Phim nổi bật
                </p>
                <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                    {featuredMovie.title}
                </h1>
                <p className="line-clamp-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {featuredMovie.description}
                </p>

                <div className="flex flex-wrap gap-2">
                    {featuredMovie.genres?.slice(0, 2).map((g) => (
                    <span
                        key={g}
                        className="rounded-md bg-white/15 px-3 py-1 text-xs font-medium text-slate-100"
                    >
                        {g}
                    </span>
                    ))}
                    <span className="rounded-md bg-white/15 px-3 py-1 text-xs font-medium text-slate-100">
                    {featuredMovie.duration} phút
                    </span>
                    <span className="rounded-md bg-white/15 px-3 py-1 text-xs font-medium text-slate-100">
                    {featuredMovie.ageRating || "Phụ đề"}
                    </span>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                        to={`/schedules?movieId=${featuredMovie._id}`}
                        className="btn-book-hero inline-flex items-center gap-2 rounded-xl bg-[#ff7347] px-6 py-3 text-sm font-bold text-black shadow-[0_0_20px_rgba(255,115,71,0.45)] transition hover:bg-[#ff5a26]"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                        >
                            <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                            <path d="M13 5v2" />
                            <path d="M13 17v2" />
                            <path d="M13 11v2" />
                        </svg>
                        <span>Đặt vé</span>
                    </Link>

                    {featuredMovie.trailer && (
                        <button
                            type="button"
                            onClick={() => setTrailerUrl(featuredMovie.trailer)}
                            className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#1f282d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="icon-play-trailer h-4 w-4 shrink-0 text-[#ff7347]"
                            >
                                <path d="M8 5.14v14l11-7-11-7z" />
                            </svg>
                            <span>Xem trailer</span>
                        </button>
                    )}
                </div>
                </div>

                <div className="md:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                    <img
                        src={featuredMovie.poster}
                        alt={featuredMovie.title}
                        className="h-[260px] w-full object-cover sm:h-[340px]"
                    />
                </div>
                </div>
            </div>
            </section>
        )}

        <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 md:px-6">
            {/* 2. BẢNG XẾP HẠNG PHIM */}
            {topMovies.length > 0 && (
            <section>
                <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
                    Bảng xếp hạng phim
                </h2>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {topMovies.map((movie, idx) => (
                    <article
                        key={movie._id}
                        className="flex gap-4 rounded-xl border border-white/10 bg-[#1a2226] p-4 transition hover:border-[#ff7347]/50"
                    >
                    <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                        <img
                            src={movie.poster}
                            alt={movie.title}
                            className="h-full w-full object-cover"
                        />
                        <span
                        className={`absolute right-1.5 top-0 rounded-b px-2 py-0.5 text-[11px] font-bold text-white ${
                            idx === 0 ? "bg-red-600" : "bg-teal-600"
                        }`}
                        >
                            Top {idx + 1}
                        </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between py-1">
                        <div>
                            <Link
                                to={`/movies/${movie._id}`}
                                className="text-lg font-bold text-white hover:text-[#ff7347]"
                            >
                                {movie.title}
                            </Link>
                            <p className="mt-1 text-xs text-slate-400">
                                {movie.duration} phút • {movie.genres?.join(", ")}
                            </p>
                        </div>
                        <div>
                            <Link
                                to={`/schedules?movieId=${movie._id}`}
                                className="flex-1 rounded-lg bg-[#ff7347] px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-[#ff5a26]"
                            >
                                Đặt vé
                            </Link>
                        </div>
                    </div>
                    </article>
                ))}
                </div>
            </section>
            )}

            {/* 3. THANH TÌM KIẾM, LỌC THỂ LOẠI & TAB ĐANG CHIẾU / SẮP CHIẾU */}
            <section>
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-4 md:flex-row md:items-center">
                <div className="flex gap-6">
                <button
                    type="button"
                    onClick={() => setActiveTab("NOW_SHOWING")}
                    className={`pb-2 text-sm font-bold uppercase tracking-wider transition ${
                    activeTab === "NOW_SHOWING"
                        ? "border-b-2 border-[#ff7347] text-[#ff7347]"
                        : "text-slate-400 hover:text-white"
                    }`}
                >
                    Phim đang chiếu ({nowShowing.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("COMING_SOON")}
                    className={`pb-2 text-sm font-bold uppercase tracking-wider transition ${
                    activeTab === "COMING_SOON"
                        ? "border-b-2 border-[#ff7347] text-[#ff7347]"
                        : "text-slate-400 hover:text-white"
                    }`}
                >
                    Các phim sắp lên sóng ({comingSoon.length})
                </button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                <label className="sr-only" htmlFor="movie-search">
                    Tìm kiếm phim
                </label>
                <input
                    id="movie-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm tên phim..."
                    className="rounded-lg border border-white/10 bg-[#1a2226] px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-[#ff7347] focus:outline-none"
                />

                <label className="sr-only" htmlFor="genre-filter">
                    Lọc thể loại
                </label>
                <select
                    id="genre-filter"
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#1a2226] px-3.5 py-2 text-sm text-white focus:border-[#ff7347] focus:outline-none"
                >
                    {allGenres.map((genre) => (
                    <option key={genre} value={genre}>
                        {genre === "ALL" ? "Tất cả thể loại" : genre}
                    </option>
                    ))}
                </select>
                </div>
            </div>

            <div className="min-h-[360px]">
            {loading ? (
                <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-80 animate-pulse rounded-xl bg-[#1a2226]" />
                ))}
                </div>
            ) : displayedMovies.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">
                Không tìm thấy bộ phim nào phù hợp.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {displayedMovies.map((movie) => (
                    <MovieCard key={movie._id} movie={movie} />
                ))}
                </div>
            )}
            </div>
            </section>
        </div>

        {/* MODAL XEM TRAILER */}
        {trailerUrl && (
            <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setTrailerUrl(null)}
            >
            <div
                className="relative w-full max-w-3xl overflow-hidden rounded-xl border border-white/10 bg-[#151c20]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <span className="text-sm font-semibold">Trailer phim</span>
                <button
                    type="button"
                    onClick={() => setTrailerUrl(null)}
                    className="rounded px-2 py-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                    ✕
                </button>
                </div>
                <div className="aspect-video w-full">
                <iframe
                    src={getYoutubeEmbedUrl(trailerUrl)}
                    title="Movie Trailer"
                    allowFullScreen
                    className="h-full w-full"
                />
                </div>
            </div>
            </div>
        )}
        </main>
    );
};

export default Home;