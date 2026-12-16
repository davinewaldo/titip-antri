import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ShieldCheck, LogIn, ClipboardList, MessageSquare } from "lucide-react";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import Card from "../components/Card";
import { useAuth } from "../store/AuthContext";
import { isAdminEmail, adminListEmpty } from "../store/admin";
import { subscribeAllReviews, type Review } from "../store/reviews";
import { subscribeAllOrders, type Order } from "../store/orders";
import { RESTAURANTS } from "../data/restaurants";

/** Peta id restoran -> nama. */
const NAME_BY_ID: Record<string, string> = Object.fromEntries(
  RESTAURANTS.map((r) => [r.id, r.name])
);
function nameOf(id: string): string {
  return NAME_BY_ID[id] ?? id;
}

const AREA_LABEL: Record<string, string> = {
  "non-smoking": "Non Smoking",
  smoking: "Smoking",
  private: "Private Room",
};

/** Label & warna status antrean. */
const STATUS_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  menunggu: { label: "Menunggu", bg: "#2a2410", fg: "#ffc174" },
  dipanggil: { label: "Dipanggil", bg: "#102a23", fg: "#4edea3" },
  selesai: { label: "Selesai", bg: "#1a1a1d", fg: "#a1a1aa" },
};

function timeMs(t: { toMillis?: () => number } | null): number | null {
  return t?.toMillis?.() ?? null;
}
function timeLabel(ms: number | null): string {
  if (!ms) return "baru saja";
  return new Date(ms).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function isToday(ms: number | null): boolean {
  if (!ms) return false;
  const d = new Date(ms);
  const n = new Date();
  return (
    d.getDate() === n.getDate() &&
    d.getMonth() === n.getMonth() &&
    d.getFullYear() === n.getFullYear()
  );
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

/** Kartu angka ringkasan. */
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-line bg-[#131316] px-2 py-3">
      <span className="font-display text-2xl font-bold text-amber">{value}</span>
      <span className="text-center text-[10px] leading-tight text-muted">{label}</span>
    </div>
  );
}

type Tab = "pesanan" | "ulasan";

/**
 * Halaman Admin / Pihak Restoran.
 * Dua tab: Pesanan (data antrean/pemesan dari Firestore) & Ulasan.
 * Akses: login Google + email admin (atau daftar admin kosong = mode demo).
 */
export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading, loginWithGoogle } = useAuth();
  const [tab, setTab] = useState<Tab>("pesanan");
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const allowed = !!user && (isAdminEmail(user.email) || adminListEmpty());

  useEffect(() => {
    if (!allowed) return;
    const unsubO = subscribeAllOrders(
      (rows) => setOrders(rows),
      (e) => setErr(e instanceof Error ? e.message : String(e))
    );
    const unsubR = subscribeAllReviews(
      (rows) => setReviews(rows),
      (e) => setErr(e instanceof Error ? e.message : String(e))
    );
    return () => {
      unsubO();
      unsubR();
    };
  }, [allowed]);

  const stats = useMemo(() => {
    const totalPesanan = orders.length;
    const totalTamu = orders.reduce((s, o) => s + (o.guestCount || 0), 0);
    const hariIni = orders.filter((o) => isToday(timeMs(o.createdAt))).length;
    const pelanggan = new Set(orders.map((o) => o.userId)).size;
    return { totalPesanan, totalTamu, hariIni, pelanggan };
  }, [orders]);

  const reviewStats = useMemo(() => {
    const total = reviews.length;
    const avg = total ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / total : 0;
    return { total, avg };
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
            Panel ini berisi data pesanan dan ulasan pelanggan. Masuk dengan akun
            Google admin untuk melihatnya.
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
          <p className="font-display text-xl font-bold text-white">Akses ditolak</p>
          <p className="text-[13px] leading-relaxed text-muted">
            Akun <b className="text-white">{user.email}</b> tidak terdaftar sebagai
            admin. Hubungi pengelola untuk didaftarkan.
          </p>
        </main>
      </MobileFrame>
    );
  }

  // --- Admin: dashboard ---
  return (
    <MobileFrame>
      <TopNav variant="back" title="Panel Admin" onBack={() => navigate("/eksplor")} />

      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-4 pt-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-amber" />
          <p className="font-display text-xl font-bold text-white">
            Dasbor Pihak Restoran
          </p>
        </div>

        {adminListEmpty() && (
          <p className="rounded-lg bg-amber-badge px-3 py-2 text-[11px] leading-relaxed text-amber-soft">
            Mode demo: semua akun login bisa melihat. Isi email admin di{" "}
            <code>src/store/admin.ts</code> untuk membatasi.
          </p>
        )}

        {/* Tab switch */}
        <div className="flex w-full gap-1 rounded-pill bg-[#131316] p-1">
          <button
            type="button"
            onClick={() => setTab("pesanan")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-pill py-2 text-[12px] font-semibold transition-colors ${
              tab === "pesanan" ? "bg-amber text-amber-ink" : "text-muted"
            }`}
          >
            <ClipboardList className="size-3.5" /> Pesanan
          </button>
          <button
            type="button"
            onClick={() => setTab("ulasan")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-pill py-2 text-[12px] font-semibold transition-colors ${
              tab === "ulasan" ? "bg-amber text-amber-ink" : "text-muted"
            }`}
          >
            <MessageSquare className="size-3.5" /> Ulasan
          </button>
        </div>

        {err && (
          <p className="rounded-lg bg-[#2a1515] px-3 py-2 text-[12px] text-[#f87171]">
            Gagal memuat data: {err}
          </p>
        )}

        {/* ---------- TAB PESANAN ---------- */}
        {tab === "pesanan" && (
          <>
            <div className="grid grid-cols-4 gap-2">
              <StatCard label="Pesanan" value={String(stats.totalPesanan)} />
              <StatCard label="Total tamu" value={String(stats.totalTamu)} />
              <StatCard label="Hari ini" value={String(stats.hariIni)} />
              <StatCard label="Pelanggan" value={String(stats.pelanggan)} />
            </div>

            {orders.length === 0 && !err ? (
              <p className="py-8 text-center text-[13px] text-muted">
                Belum ada pesanan masuk. Pesanan baru muncul di sini otomatis
                setelah pelanggan checkout.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {orders.map((o) => {
                  const st = STATUS_STYLE[o.status] ?? STATUS_STYLE.menunggu;
                  return (
                    <Card key={o.id}>
                      <div className="flex w-full flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-semibold text-white">
                            {o.restaurantName || nameOf(o.restaurantId)}
                          </span>
                          <span
                            className="shrink-0 rounded-pill px-2 py-0.5 font-mono text-[10px] font-bold"
                            style={{ background: st.bg, color: st.fg }}
                          >
                            {st.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px] text-[#d4d4d8]">
                          <span className="font-mono text-amber-soft">{o.queueCode}</span>
                          <span className="text-muted">·</span>
                          <span>{o.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-muted">
                          <span>{o.guestCount} tamu</span>
                          <span>·</span>
                          <span>{AREA_LABEL[o.area] ?? o.area}</span>
                          <span>·</span>
                          <span>{timeLabel(timeMs(o.createdAt))}</span>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ---------- TAB ULASAN ---------- */}
        {tab === "ulasan" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <StatCard label="Total ulasan" value={String(reviewStats.total)} />
              <StatCard
                label="Rata-rata rating"
                value={reviewStats.avg ? reviewStats.avg.toFixed(1) : "—"}
              />
            </div>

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
                        <span className="shrink-0">{timeLabel(timeMs(r.createdAt))}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </MobileFrame>
  );
}
