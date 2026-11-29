import { Link } from "react-router-dom";

const MovieCard = ({ movie, rank }) => {
    const { _id, title, poster, duration, genres = [], ageRating, status } = movie;
    const isNowShowing = status === "NOW_SHOWING";

    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1a2226] transition duration-300 hover:-translate-y-1 hover:border-[#ff7347]/60">
            <Link to={`/movies/${_id}`} className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
                <img
                    src={poster}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                {/* Badge xếp hạng Top */}
                {rank && (
                    <span className="absolute left-3 top-0 rounded-b-md bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow">
                        Top {rank}
                    </span>
                )}

                {/* Badge độ tuổi */}
                {ageRating && (
                    <span className="age-badge absolute right-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                        {ageRating}
                    </span>
                )}
            </Link>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <Link to={`/movies/${_id}`}>
                        <h3 className="line-clamp-1 text-base font-bold text-white transition group-hover:text-[#ff7347]">
                            {title}
                        </h3>
                    </Link>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                        {duration} phút • {genres.join(", ") || "Đang cập nhật"}
                    </p>
                </div>

                <div className="mt-4 flex gap-2">
                    <Link
                        to={isNowShowing ? `/schedules?movieId=${_id}` : `/movies/${_id}`}
                        className={`flex-1 rounded-lg bg-[#ff7347] px-3 py-2 text-center text-xs font-bold transition hover:bg-[#ff5a26] ${
                            isNowShowing ? "btn-book-hero text-black" : "text-white"
                        }`}
                    >
                        {isNowShowing ? "Đặt vé" : "Chi tiết"}
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default MovieCard;