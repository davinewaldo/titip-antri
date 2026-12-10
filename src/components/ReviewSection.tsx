import { useEffect, useState } from "react";
import { LogIn, Star } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import { addReview, subscribeReviews, type Review } from "../store/reviews";

/** Bintang untuk menampilkan / memilih rating. */
function Stars({
  value,
  onChange,
}: {
  value: number;
  onChange?: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          aria-label={`${n} bintang`}
        >
          <Star
            className={`size-4 ${
              n <= value ? "fill-amber text-amber" : "text-line"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

/** Bagian ulasan untuk satu restoran (baca + tulis via Firebase). */
export default function ReviewSection({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const { user, loginWithGoogle, logout } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Dengarkan ulasan restoran ini secara real-time.
    const unsub = subscribeReviews(
      restaurantId,
      setReviews,
      () => setError("Gagal memuat ulasan. Periksa Firestore Rules.")
    );
    return unsub;
  }, [restaurantId]);

  const submit = async () => {
    if (!user || comment.trim().length === 0) return;
    setSending(true);
    setError("");
    try {
      await addReview(user, restaurantId, rating, comment);
      setComment("");
      setRating(5);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`Gagal mengirim ulasan: ${msg}`);
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full items-center justify-between">
        <p className="font-display text-[17px] font-bold leading-[1.2] text-white">
          Ulasan ({reviews.length})
        </p>
        {user ? (
          <button
            type="button"
            onClick={logout}
            className="text-[11px] font-semibold text-muted"
          >
            Keluar
          </button>
        ) : null}
      </div>

      {/* Form tulis ulasan / ajakan login */}
      {user ? (
        <div className="flex w-full flex-col gap-2.5 rounded-card border border-line bg-surface p-3.5">
          <div className="flex items-center gap-2">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName ?? "Akun"}
                className="size-7 rounded-pill"
              />
            ) : null}
            <span className="text-xs text-muted">
              Menulis sebagai{" "}
              <span className="text-white">{user.displayName ?? "Anda"}</span>
            </span>
          </div>
          <Stars value={rating} onChange={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Bagikan pengalaman Anda di restoran ini..."
            rows={3}
            className="w-full resize-none rounded-lg border border-line bg-[#1f1f22] p-3 text-sm text-white outline-none placeholder:text-muted focus:border-amber"
          />
          {error ? <p className="text-[11px] text-[#f87171]">{error}</p> : null}
          <button
            type="button"
            onClick={submit}
            disabled={sending || comment.trim().length === 0}
            className="h-10 w-full rounded-pill bg-amber text-[13px] font-bold text-amber-ink transition-opacity active:opacity-80 disabled:opacity-40"
          >
            {sending ? "Mengirim..." : "Kirim Ulasan"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => loginWithGoogle().catch(() => setError("Login dibatalkan."))}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-pill border border-line bg-surface text-[13px] font-semibold text-white"
        >
          <LogIn className="size-4 text-amber" />
          Masuk dengan Google untuk menulis ulasan
        </button>
      )}

      {/* Daftar ulasan */}
      <div className="flex w-full flex-col gap-2.5">
        {reviews.length === 0 ? (
          <p className="py-2 text-xs text-muted">
            Belum ada ulasan. Jadilah yang pertama!
          </p>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="flex w-full flex-col gap-1.5 rounded-card border border-line bg-surface p-3"
            >
              <div className="flex items-center gap-2">
                {r.userPhoto ? (
                  <img src={r.userPhoto} alt={r.userName} className="size-6 rounded-pill" />
                ) : (
                  <span className="grid size-6 place-items-center rounded-pill bg-amber-badge text-[10px] font-bold text-amber-soft">
                    {r.userName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="flex-1 text-xs font-semibold text-white">
                  {r.userName}
                </span>
                <Stars value={r.rating} />
              </div>
              <p className="text-xs leading-[1.5] text-muted">{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
