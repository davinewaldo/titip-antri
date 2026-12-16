import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  ShieldCheck,
  LogIn,
  ClipboardList,
  MessageSquare,
  Search,
  Download,
  Trophy,
  Trash2,
} from "lucide-react";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import Card from "../components/Card";
import { useAuth } from "../store/AuthContext";
import { isAdminEmail, adminListEmpty } from "../store/admin";
import { subscribeAllReviews, deleteReview, type Review } from "../store/reviews";
import {
  subscribeAllOrders,
  updateOrderStatus,
  type Order,
} from "../store/orders";
import { RESTAURANTS } from "../data/restaurants";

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

const STATUS_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  menunggu: { label: "Menunggu", bg: "#2a2410", fg: "#ffc174" },
  dipanggil: { label: "Dipanggil", bg: "#102a23", fg: "#4edea3" },
  selesai: { label: "Selesai", bg: "#1a1a1d", fg: "#a1a1aa" },
};
const STATUS_ORDER = ["menunggu", "dipanggil", "selesai"];
/** Status berikutnya saat admin klik tombol siklus. */
function nextStatus(s: string): string {
  const i = STATUS_ORDER.indexOf(s);
  return STATUS_ORDER[(i + 1) % STATUS_ORDER.length];
}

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
function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-line bg-[#131316] px-2 py-3">
      <span className="font-display text-2xl font-bold text-amber">{value}</span>
      <span className="text-center text-[10px] leading-tight text-muted">{label}</span>
    </div>
  );
}

type Tab = "pesanan" | "ulasan" | "statistik";

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading, loginWithGoogle } = useAuth();
  const [tab, setTab] = useState<Tab>("pesanan");
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [err, setErr] = useState<string | null>(null);

  // Filter pesanan
  const [qText, setQText] = useState("");
  const [fStatus, setFStatus] = useState("semua");
  const [fResto, setFResto] = useState("semua");
  const [busy, setBusy] = useState<string | null>(null);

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

  // Daftar restoran yang punya pesanan (untuk dropdown filter)
  const restoOptions = useMemo(() => {
    const ids = Array.from(new Set(orders.map((o) => o.restaurantId)));
    return ids.map((id) => ({ id, name: nameOf(id) }));
  }, [orders]);

  // Pesanan setelah filter + cari
  const filteredOrders = useMemo(() => {
    const q = qText.trim().toLowerCase();
    return orders.filter((o) => {
      if (fStatus !== "semua" && o.status !== fStatus) return false;
      if (fResto !== "semua" && o.restaurantId !== fResto) return false;
      if (
        q &&
        !(o.customerName || "").toLowerCase().includes(q) &&
        !(o.queueCode || "").toLowerCase().includes(q) &&
        !(o.restaurantName || nameOf(o.restaurantId)).toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [orders, qText, fStatus, fResto]);

  // Grafik pesanan 7 hari terakhir
  const chart = useMemo(() => {
    const days: { label: string; count: number }[] = [];
    const now = new Date();
    const buckets: Record<string, number> = {};
    orders.forEach((o) => {
      const ms = timeMs(o.createdAt);
      if (ms) buckets[dayKey(ms)] = (buckets[dayKey(ms)] ?? 0) + 1;
    });
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      days.push({
        label: d.toLocaleDateString("id-ID", { weekday: "short" }),
        count: buckets[k] ?? 0,
      });
    }
    const max = Math.max(1, ...days.map((d) => d.count));
    return { days, max };
  }, [orders]);

  // Restoran terlaris (jumlah pesanan + rata-rata rating)
  const topResto = useMemo(() => {
    const countByResto: Record<string, number> = {};
    orders.forEach((o) => {
      countByResto[o.restaurantId] = (countByResto[o.restaurantId] ?? 0) + 1;
    });
    const ratingByResto: Record<string, number[]> = {};
    reviews.forEach((r) => {
      (ratingByResto[r.restaurantId] ??= []).push(r.rating);
    });
    return Object.entries(countByResto)
      .map(([id, count]) => {
        const rs = ratingByResto[id] ?? [];
        const avg = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;
        return { id, name: nameOf(id), count, avg };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [orders, reviews]);

  const handleCycleStatus = async (o: Order) => {
    if (busy) return;
    setBusy(o.id);
    try {
      await updateOrderStatus(o.id, nextStatus(o.status));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const handleDeleteReview = async (r: Review) => {
    if (busy) return;
    if (!confirm("Hapus ulasan ini? Tindakan tidak bisa dibatalkan.")) return;
    setBusy(r.id);
    try {
      await deleteReview(r.id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const downloadCsv = () => {
    const head = [
      "nomor_antrean",
      "restoran",
      "pemesan",
      "telepon",
      "tamu",
      "ruangan",
      "status",
      "waktu",
    ];
    const rows = filteredOrders.map((o) =>
      [
        o.queueCode,
        o.restaurantName || nameOf(o.restaurantId),
        o.customerName,
        o.customerPhone,
        String(o.guestCount),
        AREA_LABEL[o.area] ?? o.area,
        o.status,
        timeLabel(timeMs(o.createdAt)),
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [head.join(","), ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pesanan-titipantri.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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

  const tabs: { id: Tab; label: string; icon: typeof ClipboardList }[] = [
    { id: "pesanan", label: "Pesanan", icon: ClipboardList },
    { id: "ulasan", label: "Ulasan", icon: MessageSquare },
    { id: "statistik", label: "Statistik", icon: Trophy },
  ];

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
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-pill py-2 text-[12px] font-semibold transition-colors ${
                tab === t.id ? "bg-amber text-amber-ink" : "text-muted"
              }`}
            >
              <t.icon className="size-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {err && (
          <p className="rounded-lg bg-[#2a1515] px-3 py-2 text-[12px] text-[#f87171]">
            {err}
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

            {/* Cari + filter */}
            <div className="flex w-full items-center gap-2 rounded-card bg-[#1f1f22] p-2.5">
              <Search className="size-4 shrink-0 text-muted" />
              <input
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Cari nama / nomor antrean / restoran..."
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder:text-muted"
              />
            </div>
            <div className="flex w-full gap-2">
              <select
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value)}
                className="flex-1 rounded-lg border border-line bg-[#131316] px-2 py-2 text-[11px] text-white outline-none"
              >
                <option value="semua">Semua status</option>
                <option value="menunggu">Menunggu</option>
                <option value="dipanggil">Dipanggil</option>
                <option value="selesai">Selesai</option>
              </select>
              <select
                value={fResto}
                onChange={(e) => setFResto(e.target.value)}
                className="flex-1 rounded-lg border border-line bg-[#131316] px-2 py-2 text-[11px] text-white outline-none"
              >
                <option value="semua">Semua restoran</option>
                {restoOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={downloadCsv}
                title="Unduh CSV"
                className="grid shrink-0 place-items-center rounded-lg border border-line bg-[#131316] px-3 text-amber-soft"
              >
                <Download className="size-4" />
              </button>
            </div>

            {filteredOrders.length === 0 && !err ? (
              <p className="py-8 text-center text-[13px] text-muted">
                {orders.length === 0
                  ? "Belum ada pesanan masuk. Pesanan baru muncul di sini otomatis setelah pelanggan checkout."
                  : "Tidak ada pesanan yang cocok dengan filter."}
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredOrders.map((o) => {
                  const st = STATUS_STYLE[o.status] ?? STATUS_STYLE.menunggu;
                  return (
                    <Card key={o.id}>
                      <div className="flex w-full flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-semibold text-white">
                            {o.restaurantName || nameOf(o.restaurantId)}
                          </span>
                          <button
                            type="button"
                            disabled={busy === o.id}
                            onClick={() => handleCycleStatus(o)}
                            title="Klik untuk ubah status"
                            className="shrink-0 rounded-pill px-2 py-0.5 font-mono text-[10px] font-bold"
                            style={{ background: st.bg, color: st.fg }}
                          >
                            {busy === o.id ? "…" : st.label} ⟳
                          </button>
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
                        <div className="flex shrink-0 items-center gap-2">
                          <span>{timeLabel(timeMs(r.createdAt))}</span>
                          <button
                            type="button"
                            disabled={busy === r.id}
                            onClick={() => handleDeleteReview(r)}
                            title="Hapus ulasan"
                            className="grid place-items-center rounded-md border border-line px-1.5 py-1 text-[#f87171]"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* ---------- TAB STATISTIK ---------- */}
        {tab === "statistik" && (
          <>
            <p className="text-[12px] font-semibold text-white">
              Pesanan 7 hari terakhir
            </p>
            <div className="flex items-end justify-between gap-2 rounded-xl border border-line bg-[#131316] px-3 pb-2 pt-4">
              {chart.days.map((d, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] text-amber-soft">{d.count}</span>
                  <div
                    className="w-full rounded-t bg-amber"
                    style={{
                      height: `${8 + (d.count / chart.max) * 72}px`,
                      opacity: d.count ? 1 : 0.25,
                    }}
                  />
                  <span className="text-[9px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>

            <p className="mt-2 text-[12px] font-semibold text-white">
              Restoran terlaris
            </p>
            {topResto.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-muted">
                Belum ada data pesanan.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {topResto.map((r, i) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-[#131316] px-3 py-2.5"
                  >
                    <span className="font-display text-lg font-bold text-amber">
                      #{i + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[12px] font-semibold text-white">
                        {r.name}
                      </span>
                      <span className="text-[10px] text-muted">
                        {r.count} pesanan
                        {r.avg ? ` · ★ ${r.avg.toFixed(1)}` : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </MobileFrame>
  );
}
