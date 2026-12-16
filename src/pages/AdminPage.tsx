import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ShieldCheck, LogIn } from "lucide-react";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import Card from "../components/Card";
import { useAuth } from "../store/AuthContext";
import { isAdminEmail, adminListEmpty } from "../store/admin";
import { subscribeAllReviews, type Review } from "../store/reviews";
import { RESTAURANTS } from "../data/restaurants";

/** Peta id restoran -> nama, untuk menampilkan nama di daftar ulasan. */
const NAME_BY_ID: Record<string, string> = Object.fromEntries(
  RESTAURANTS.map((r) => [r.id, r.name])
);

function nameOf(id: string): string {
  return NAME_BY_ID[id] ?? id;
}

/** Format waktu ulasan (atau "baru saja" jika belum tersimpan server). */
function timeLabel(r: Review): string {
  const ms = r.createdAt?.toMillis?.();
  if (!ms) return "baru saja";
  return new Date(ms).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Bintang kecil untuk rating. */
function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className="size-3.5"
          fill={i <= value ? "#ffc174" : "none"}
          stroke={i <= value ? "#ffc174" : "#52525b"}
        />
      ))}
    </span>
  );
}

/**
 * Halaman Admin / Pihak Restoran.
 * Hanya bisa diakses setelah login Google DAN email termasuk admin
 * (atau daftar admin masih kosong = mode demo). Menampilkan semua ulasan
 * dari semua restoran secara real-time + ringkasan jumlah & rata-rata.
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading, loginWithGoogle } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const allowed = !!user && (isAdminEmail(user.email) || adminListEmpty());

  useEffect(() => {
    if (!allowed) return;
    const unsub = subscribeAllReviews(
      (rows) => {
        setReviews(rows);
        setErr(null);
      },
      (e) => setErr(e instanceof Error ? e.message : String(e))
    );
    return unsub;
  }, [allowed]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / total
        : 0;
    const restoranCount = new Set(reviews.map((r) => r.restaurantId)).size;
    return { total, avg, restoranCount };
  }, [reviews]);

  // --- Belum login ---
  if (!loading && !user) {
    return (
      <MobileFrame>
        <TopNav variant="back" title="Panel Admin" onBack={() => navigate("/eksplor")} />
        <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <ShieldCheck className="size-12 text-amber" />
          <p className="font-display text-xl font-bold text-white">
            Khusus Admin & Pihak Restoran
          </p>
          <p className="text-[13px] leading-relaxed text-muted">
            Halaman ini berisi semua ulasan pelanggan. Masuk dengan akun Google
            admin untuk melihatnya.
          </p>
          <button
            type="button"
            onClick={() => loginWithGoogle().catch(() => {})}
            className="inline-flex items-center gap-2 rounded-pill bg-amber px-5 py-3 text-sm font-bold text-amber-ink"
          >
            <LogIn className="size-4" /> Masuk dengan Google
          </button>
        </main>
      </MobileFrame>
    );
  }

  // --- Login tapi bukan admin ---
  if (!loading && user && !allowed) {
    return (
      <MobileFrame>
        <TopNav variant="back" title="Panel Admin" onBack={() => navigate("/eksplor")} />
        <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <ShieldCheck className="size-12 text-[#f87171]" />
          <p className="font-display text-xl font-bold text-white">
            Akses ditolak
          </p>
          <p className="text-[13px] leading-relaxed text-muted">
            Akun <b className="text-white">{user.email}</b> tidak terdaftar
            sebagai admin. Hubungi pengelola untuk didaftarkan di daftar admin.
          </p>
        </main>
      </MobileFrame>
    );
  }

  // --- Admin: dashboard ulasan ---
  return (
    <MobileFrame>
      <TopNav variant="back" title="Panel Admin" onBack={() => navigate("/eksplor")} />

      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-4 pt-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-amber" />
          <p className="font-display text-xl font-bold text-white">
            Ulasan Pelanggan
          </p>
        </div>
        {adminListEmpty() && (
          <p className="rounded-lg bg-amber-badge px-3 py-2 text-[11px] leading-relaxed text-amber-soft">
            Mode demo: daftar admin masih kosong, jadi semua akun login bisa
            melihat. Isi email admin di <code>src/store/admin.ts</code> untuk
            membatasi.
          </p>
        )}

        {/* Ringkasan */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Total ulasan", value: String(stats.total) },
            { label: "Rata-rata", value: stats.avg ? stats.avg.toFixed(1) : "—" },
            { label: "Restoran", value: String(stats.restoranCount) },
          ].map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center gap-1 rounded-xl border border-line bg-[#131316] px-2 py-3"
            >
              <span className="font-display text-2xl font-bold text-amber">
                {s.value}
              </span>
              <span className="text-[10px] text-muted">{s.label}</span>
            </div>
          ))}
        </div>

        {err && (
          <p className="rounded-lg bg-[#2a1515] px-3 py-2 text-[12px] text-[#f87171]">
            Gagal memuat ulasan: {err}
          </p>
        )}

        {/* Daftar ulasan */}
        {reviews.length === 0 && !err ? (
          <p className="py-8 text-center text-[13px] text-muted">
            Belum ada ulasan dari pelanggan.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {reviews.map((r) => (
              <Card key={r.id}>
                <div className="flex w-full flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-white">
                      {nameOf(r.restaurantId)}
                    </span>
                    <Stars value={r.rating} />
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#d4d4d8]">
                    {r.comment}
                  </p>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                    <span className="truncate">oleh {r.userName || "Pengguna"}</span>
                    <span className="shrink-0">{timeLabel(r)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </MobileFrame>
  );
}
