import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import StageLabel from "../components/StageLabel";
import ActionBar from "../components/ActionBar";
import PrimaryButton from "../components/PrimaryButton";
import { useBooking, type Restaurant } from "../store/BookingContext";
import { RESTAURANTS, CATEGORIES, CITIES } from "../data/restaurants";
import { useAuth } from "../store/AuthContext";
import { isAdminEmail, adminListEmpty } from "../store/admin";

/** Halaman 04 — Eksplor Restoran (daftar restoran Surabaya & Malang). */
export default function EksplorPage() {
  const navigate = useNavigate();
  const booking = useBooking();
  const { user } = useAuth();
  const showAdmin = !!user && (isAdminEmail(user.email) || adminListEmpty());
  const [city, setCity] = useState<string>("Surabaya");
  const [category, setCategory] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(RESTAURANTS[0].id);

  const q = query.trim().toLowerCase();

  const list = useMemo(
    () =>
      RESTAURANTS.filter((r) => {
        if (r.city !== city) return false;
        if (category !== "Semua" && r.category !== category) return false;
        if (q && !r.name.toLowerCase().includes(q) && !r.address.toLowerCase().includes(q))
          return false;
        return true;
      }),
    [city, category, q]
  );

  const chosen: Restaurant | undefined =
    list.find((r) => r.id === selectedId) ?? list[0];

  const handleNext = () => {
    if (!chosen) return;
    booking.set("restaurant", chosen);
    navigate("/detail");
  };

  const shortName = (name: string) => name.split(" (")[0];

  return (
    <MobileFrame>
      <TopNav variant="brand" />
      <StageLabel>04 / 11 · EKSPLOR RESTORAN</StageLabel>

      <main className="flex min-h-0 flex-1 flex-col items-start gap-4 overflow-y-auto px-5 pb-3 pt-2.5">
        {/* Filter kota */}
        <div className="flex w-full items-start gap-2">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCity(c);
                setSelectedId("");
              }}
              className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-[5px] transition-colors ${
                city === c ? "bg-amber-badge" : "bg-surface"
              }`}
            >
              <span
                className={`size-[5px] shrink-0 rounded-pill ${
                  city === c ? "bg-amber" : "bg-muted"
                }`}
              />
              <span
                className={`whitespace-nowrap font-mono text-[10px] font-bold uppercase ${
                  city === c ? "text-amber-soft" : "text-muted"
                }`}
              >
                {c}
              </span>
            </button>
          ))}
        </div>

        <h1 className="w-full font-display text-[26px] font-bold leading-[1.2] text-white">
          Mau makan di mana hari ini?
        </h1>

        {/* Search */}
        <div className="flex w-full items-center gap-2.5 rounded-card bg-[#1f1f22] p-[13px]">
          <Search className="size-[17px] shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari restoran atau kuliner favorit..."
            className="flex-1 bg-transparent text-xs leading-[1.5] text-white outline-none placeholder:text-muted"
          />
        </div>

        {/* Kategori */}
        <div className="flex w-full items-start gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-pill px-2.5 py-[7px] text-[10px] font-semibold transition-colors ${
                category === c ? "bg-amber text-amber-ink" : "bg-surface text-muted"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <p className="w-full text-[11px] text-muted">
          {list.length} restoran di {city}
        </p>

        {/* Daftar restoran */}
        {list.map((r) => {
          const selected = chosen?.id === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedId(r.id)}
              className={`flex w-full items-start gap-3 rounded-card bg-surface p-2.5 text-left ring-2 transition-all ${
                selected ? "ring-amber" : "ring-transparent"
              }`}
            >
              <div className="h-[62px] w-[65px] shrink-0 overflow-hidden rounded-card">
                <img src={r.photo} alt={r.name} className="size-full object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[1.5]">
                <p className="truncate text-xs font-semibold text-white">{r.name}</p>
                <p className="truncate text-[10px] text-muted">{r.address}</p>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="font-semibold text-amber-soft">★ {r.rating}</span>
                  <span className="text-muted">· {r.category}</span>
                  <span className="text-muted">· antre {r.estimate}</span>
                </div>
              </div>
            </button>
          );
        })}

        {list.length === 0 && (
          <p className="w-full py-6 text-center text-xs text-muted">
            Tidak ada restoran yang cocok dengan filter "{query || category}".
          </p>
        )}

        {showAdmin && (
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="mt-1 w-full rounded-card border border-line bg-[#131316] px-4 py-3 text-left text-[11px] font-semibold text-amber-soft"
          >
            🛡️ Panel Admin / Pihak Restoran — lihat semua ulasan pelanggan
          </button>
        )}
      </main>

      <ActionBar>
        <PrimaryButton onClick={handleNext} disabled={!chosen}>
          {chosen ? `Pilih ${shortName(chosen.name)}` : "Pilih restoran"}
        </PrimaryButton>
      </ActionBar>
    </MobileFrame>
  );
}
