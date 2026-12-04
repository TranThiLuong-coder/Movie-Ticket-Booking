import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getShowtimes } from "../services/showtimeService";


const WEEKDAYS = ["C.Nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

const buildNext7Days = () => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);

        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");

        return {
            iso: `${yyyy}-${mm}-${dd}`,
            dayMonth: `${dd}/${mm}`,
            weekday: i === 0 ? "Hôm nay" : WEEKDAYS[d.getDay()],
        };
    });
};

const formatTime = (isoString) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
};

const Schedules = () => {
    const days = useMemo(() => buildNext7Days(), []);
    const [searchParams] = useSearchParams();
    const movieIdFilter = searchParams.get("movieId");
    const navigate = useNavigate();

    const [selectedDate, setSelectedDate] = useState(days[0].iso);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchSchedules = async () => {
            try {
                setLoading(true);
                const params = { date: selectedDate };
                if (movieIdFilter) params.movieId = movieIdFilter;

                const res = await getShowtimes(params);
                const list = Array.isArray(res) ? res : res?.data || res?.showtimes || [];
                if (isMounted) setShowtimes(list);
            } catch (err) {
                console.error("Lỗi tải lịch chiếu:", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        fetchSchedules();
        return () => {
            isMounted = false;
        };
    }, [selectedDate, movieIdFilter]);

    const groupedByMovie = useMemo(() => {
        const cutoff = Date.now() + 15 * 60 * 1000;
        const map = new Map();
        showtimes.forEach((st) => {
            if (new Date(st.startTime).getTime() <= cutoff) return;
            const movie = st.movieId;
            if (!movie || !movie._id) return;
            if (!map.has(movie._id)) {
                map.set(movie._id, { movie, items: [] });
            }
            map.get(movie._id).items.push(st);
        });
        return Array.from(map.values());
    }, [showtimes]);

    return (
        <main className="min-h-screen bg-[#0f1417] pb-16 text-white">
        {/* Thanh chọn ngày & Stepper */}
        <section className="mx-auto max-w-7xl px-4 py-6 md:px-6">
            <Link
            to="/"
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
            >
            ← Trang chủ
            </Link>

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            {/* 7 ngày */}
            <div className="flex gap-2.5 overflow-x-auto pb-2">
                {days.map((day) => {
                    const isActive = day.iso === selectedDate;
                    return (
                        <button
                            key={day.iso}
                            type="button"
                            onClick={() => setSelectedDate(day.iso)}
                            className={`flex min-w-[72px] flex-col items-center rounded-xl border px-3 py-2.5 transition ${
                                isActive
                                    ? "date-btn-active border-[#ff7347] bg-[#1a2226] text-[#ff7347]"
                                    : "border-white/10 bg-[#1a2226] text-slate-300 hover:border-white/30"
                            }`}
                        >
                            <span
                                className={`rounded px-2 py-0.5 text-xs font-bold ${
                                    isActive
                                        ? "bg-[#ff7347]/15 text-[#ff7347]"
                                        : "bg-white/10 text-slate-200"
                                }`}
                            >
                                {day.dayMonth}
                            </span>
                            <span
                                className={`mt-1.5 text-xs font-medium ${
                                    isActive ? "text-[#ff7347]" : ""
                                }`}
                            >
                                {day.weekday}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Stepper 01 -> 02 -> 03 */}
            <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2 font-semibold text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ff7347] text-[11px] font-bold">
                    01
                </span>
                <span>Show time</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1a2226] text-[11px] font-bold">
                    02
                </span>
                <span>Your seats</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1a2226] text-[11px] font-bold">
                    03
                </span>
                <span>Checkout</span>
                </div>
            </div>
            </div>
        </section>

        {/* Dải tiêu đề DANH SÁCH PHIM */}
        <div className="border-y border-white/10 bg-[#2a2f32] py-3">
            <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h1 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Danh sách phim
            </h1>
            </div>
        </div>

        {/* Danh sách phim và khung giờ */}
        <section className="mx-auto max-w-7xl space-y-8 px-4 pt-8 md:px-6">
            {loading ? (
            <div className="space-y-4">
                {[1, 2].map((i) => (
                <div key={i} className="h-44 animate-pulse rounded-xl bg-[#1a2226]" />
                ))}
            </div>
            ) : groupedByMovie.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#1a2226] py-14 text-center">
                <p className="text-slate-400">Chưa có suất chiếu nào trong ngày này.</p>
            </div>
            ) : (
            groupedByMovie.map(({ movie, items }) => (
                <article
                key={movie._id}
                className="rounded-xl border border-white/10 bg-[#151c20] p-5"
                >
                <Link
                    to={`/movies/${movie._id}`}
                    className="text-xl font-bold text-white transition hover:text-[#ff7347]"
                >
                    {movie.title}
                </Link>

                <div className="mt-4 flex flex-col gap-6 sm:flex-row">
                    {/* Poster + Link Trailer */}
                    <div className="w-36 shrink-0">
                    <Link to={`/movies/${movie._id}`} className="block overflow-hidden rounded-lg">
                        <img
                            src={movie.poster}
                            alt={movie.title}
                            className="aspect-[2/3] w-full rounded-lg object-cover transition duration-200 hover:scale-105"
                        />
                    </Link>
                    {movie.trailer && (
                        <a
                            href={movie.trailer}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 block text-center text-xs font-medium text-[#ff7347] hover:underline"
                        >
                        Trailer
                        </a>
                    )}
                    </div>

                    {/* Các suất chiếu */}
                    <div className="flex-1">
                    <p className="mb-3 text-sm font-medium text-slate-300">
                        2D Vietsub • {movie.duration} phút
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {items.map((st) => {
                            const totalSeats =
                                st.roomId?.rowsCount && st.roomId?.seatsPerRow
                                    ? st.roomId.rowsCount * st.roomId.seatsPerRow
                                    : st.roomId?.seats?.length || 80;
                            const bookedCount = st.bookedSeats?.length || 0;
                            const available = Math.max(totalSeats - bookedCount, 0);

                            return (
                                <button
                                    key={st._id}
                                    type="button"
                                    onClick={() => navigate(`/booking/${st._id}`)}
                                    className="group flex min-w-[110px] flex-col items-center rounded-lg border border-white/10 bg-[#232b30] px-4 py-2.5 transition hover:border-[#ff7347] hover:bg-[#ff7347]/15"
                                >
                                <span className="text-sm font-bold text-white group-hover:text-[#ff7347]">
                                    {formatTime(st.startTime)}
                                </span>
                                <span className="mt-0.5 text-[11px] text-slate-400">
                                    Còn {available}/{totalSeats} ghế
                                </span>
                                {st.roomId?.name && (
                                    <span className="mt-0.5 text-[10px] text-slate-500">
                                    {st.roomId.name}
                                    </span>
                                )}
                                </button>
                            );
                        })}
                    </div>
                    </div>
                </div>
                </article>
            ))
            )}
        </section>
        </main>
    );
};

export default Schedules;