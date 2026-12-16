import { useState } from "react";
import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import StageLabel from "../components/StageLabel";
import Card from "../components/Card";
import Divider from "../components/Divider";
import DetailRow from "../components/DetailRow";
import ActionBar from "../components/ActionBar";
import PrimaryButton from "../components/PrimaryButton";
import { useBooking } from "../store/BookingContext";
import { useAuth } from "../store/AuthContext";
import { addOrder } from "../store/orders";

/** Badge hijau "VIP PARTNER" (sesuai revisi Figma Page 7). */
function GreenBadge({ children }: { children: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-pill bg-[#102a23] px-2.5 py-[5px]">
      <span className="size-[5px] shrink-0 rounded-pill bg-[#4edea3]" />
      <span className="whitespace-nowrap font-mono text-[10px] font-bold text-[#4edea3]">
        {children}
      </span>
    </div>
  );
}

/** Halaman 07 — Checkout (layanan antrean digital gratis). */
const AREA_LABEL: Record<string, string> = {
  "non-smoking": "Non Smoking",
  smoking: "Smoking",
  private: "Private Room",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const booking = useBooking();
  const { user } = useAuth();
  const [agree, setAgree] = useState(booking.consent);
  const [saving, setSaving] = useState(false);

  const areaLabel = AREA_LABEL[booking.area] ?? booking.area;

  const handleConfirm = async () => {
    if (!agree || saving) return;
    booking.set("consent", true);

    // Buat nomor antrean & tiket ID acak agar unik tiap pesanan (profesional).
    const letter = "ABCDEF"[Math.floor(Math.random() * 6)];
    const num = String(Math.floor(Math.random() * 900) + 100); // 100..999
    const queueCode = `${letter}-${num}`;
    const ticketId = `TA-${new Date().getFullYear()}-${num}${Math.floor(
      Math.random() * 9
    )}`;
    // Simpan ke booking agar halaman Tiket menampilkan nomor yang sama.
    booking.set("queueCode", queueCode);
    booking.set("ticketId", ticketId);

    // Simpan pesanan ke Firestore agar muncul di panel admin.
    // Hanya bila user login; kegagalan simpan tidak menghalangi tiket tampil.
    if (user) {
      try {
        setSaving(true);
        await addOrder(user, {
          customerName: booking.customerName,
          customerPhone: booking.customerPhone,
          restaurantId: booking.restaurant.id,
          restaurantName: booking.restaurant.name,
          guestCount: Number(booking.guestCount) || 0,
          area: booking.area,
          note: booking.note,
          queueCode,
          ticketId,
        });
      } catch (e) {
        console.error("Gagal menyimpan pesanan:", e);
      } finally {
        setSaving(false);
      }
    }

    navigate("/tiket");
  };

  return (
    <MobileFrame>
      <TopNav variant="back" title="Checkout" onBack={() => navigate("/pemesan")} />
      <StageLabel>07 / 11 · CHECKOUT</StageLabel>

      <main className="flex min-h-0 flex-1 flex-col items-start gap-4 overflow-y-auto px-5 pb-3 pt-2.5">
        <h1 className="w-full font-display text-[26px] font-bold leading-[1.2] text-white">
          Satu langkah lagi untuk antre.
        </h1>

        {/* Ringkasan restoran + pemesan */}
        <Card className="flex flex-col gap-3">
          <div className="flex w-full flex-col gap-[5px]">
            <GreenBadge>VIP PARTNER</GreenBadge>
            <p className="font-display text-xl font-bold leading-[1.2] text-white">
              {booking.restaurant.name}
            </p>
            <p className="text-xs leading-[1.5] text-muted">
              {booking.guestCount} tamu · {areaLabel}
            </p>
          </div>
          <Divider />
          <DetailRow label="Pemesan" value={booking.customerName} />
        </Card>

        <p className="w-full text-xs leading-[1.5] text-muted">
          Hanya layanan antrean digital. Makanan dan minuman dipesan serta
          dibayar di restoran.
        </p>

        {/* Consent */}
        <button
          type="button"
          onClick={() => setAgree((v) => !v)}
          className="flex w-full items-start gap-2.5 text-left"
        >
          <span
            className={`grid size-5 shrink-0 place-items-center rounded-[4px] ${
              agree ? "bg-amber" : "border border-line bg-transparent"
            }`}
          >
            {agree ? <Check className="size-3.5 text-amber-ink" /> : null}
          </span>
          <span className="flex-1 text-[11px] leading-[1.6] text-muted">
            Saya menyetujui{" "}
            <span className="text-amber-soft underline">
              Syarat &amp; Kebijakan Layanan
            </span>{" "}
            serta ketentuan konfirmasi di kasir dalam 5 menit setelah dipanggil.
          </span>
        </button>
      </main>

      <ActionBar secondary="Tidak ada pembayaran untuk layanan promo ini.">
        <PrimaryButton onClick={handleConfirm} disabled={!agree || saving}>
          {saving ? "Menyimpan..." : "Konfirmasi & Terbitkan Tiket"}
        </PrimaryButton>
      </ActionBar>
    </MobileFrame>
  );
}
