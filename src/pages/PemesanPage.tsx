import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileFrame from "../components/MobileFrame";
import TopNav from "../components/TopNav";
import StageLabel from "../components/StageLabel";
import Card from "../components/Card";
import FormField from "../components/FormField";
import InfoBox from "../components/InfoBox";
import ActionBar from "../components/ActionBar";
import PrimaryButton from "../components/PrimaryButton";
import { useBooking } from "../store/BookingContext";
import { useAuth } from "../store/AuthContext";

/** Ambil nama tampilan dari akun Google: displayName, atau bagian depan email. */
function nameFromUser(
  displayName: string | null | undefined,
  email: string | null | undefined
): string {
  if (displayName && displayName.trim()) return displayName.trim();
  if (email) {
    const front = email.split("@")[0].replace(/[._]+/g, " ");
    // Kapitalkan tiap kata agar lebih rapi
    return front.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return "";
}

/** Badge hijau "VIP PARTNER" dsb. */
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

/** Badge amber kecil (mono), mis. "AUTOFILL AKUN". */
function AmberBadge({ children }: { children: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-pill bg-amber-badge px-2.5 py-[5px]">
      <span className="size-[5px] shrink-0 rounded-pill bg-amber" />
      <span className="whitespace-nowrap font-mono text-[10px] font-bold text-amber-soft">
        {children}
      </span>
    </div>
  );
}

/** Label area ruangan dari kode. */
const AREA_LABEL: Record<string, string> = {
  "non-smoking": "Non Smoking",
  smoking: "Smoking",
  private: "Private Room",
};

/** Halaman 06 — Data Pemesan & Konfirmasi. */
export default function PemesanPage() {
  const navigate = useNavigate();
  const booking = useBooking();
  const { user } = useAuth();
  const [name, setName] = useState(booking.customerName);
  const [phone, setPhone] = useState(booking.customerPhone);
  const [note, setNote] = useState(booking.note);
  // Nama sudah diubah manual oleh user? jangan timpa dengan nama Google.
  const nameEdited = useRef(false);

  // Isi nama otomatis dari akun Google saat login termuat (asinkron),
  // selama user belum mengetik nama sendiri.
  useEffect(() => {
    if (nameEdited.current) return;
    const g = nameFromUser(user?.displayName, user?.email);
    if (g) setName(g);
  }, [user]);

  const valid = name.trim().length > 1 && phone.trim().length >= 8;
  const areaLabel = AREA_LABEL[booking.area] ?? booking.area;

  const handleNext = () => {
    if (!valid) return;
    booking.set("customerName", name);
    booking.set("customerPhone", phone);
    booking.set("note", note);
    navigate("/checkout");
  };

  return (
    <MobileFrame>
      <TopNav variant="back" title="Konfirmasi Antrean" onBack={() => navigate("/detail")} />
      <StageLabel>06 / 11 · DATA PEMESAN</StageLabel>

      <main className="flex min-h-0 flex-1 flex-col items-start gap-4 overflow-y-auto px-5 pb-3 pt-2.5">
        {/* Restaurant summary */}
        <Card>
          <div className="flex w-full flex-col gap-[5px]">
            <GreenBadge>VIP PARTNER</GreenBadge>
            <p className="font-display text-xl font-bold leading-[1.2] text-white">
              {booking.restaurant.name}
            </p>
            <p className="text-[11px] leading-[1.5] text-muted">
              {booking.restaurant.address}
            </p>
            <p className="text-xs leading-[1.5] text-muted">
              {booking.guestCount} tamu · {areaLabel}
            </p>
          </div>
        </Card>

        {/* Customer form */}
        <div className="flex w-full flex-col gap-3.5">
          <div className="flex w-full items-center justify-between">
            <p className="flex-1 font-display text-xl font-bold leading-[1.2] text-white">
              Data Pemesan
            </p>
            <AmberBadge>AUTOFILL AKUN</AmberBadge>
          </div>

          <FormField label="Nama lengkap" value={name} onChange={setName} />
          <FormField
            label="Nomor WhatsApp aktif"
            value={phone}
            onChange={setPhone}
            inputMode="tel"
          />
          <p className="w-full text-[11px] leading-[1.5] text-[#4edea3]">
            ✓ Terverifikasi · Notifikasi WhatsApp aktif
          </p>
          <FormField
            label="Catatan khusus (opsional)"
            value={note}
            onChange={setNote}
          />
        </div>

        <InfoBox title="Ketentuan kedatangan">
          Konfirmasi di kasir maksimal 5 menit setelah nomor Anda dipanggil.
          Pastikan Anda sudah berada di sekitar restoran.
        </InfoBox>
      </main>

      <ActionBar secondary="Periksa kembali data sebelum melanjutkan.">
        <PrimaryButton onClick={handleNext} disabled={!valid}>
          Lanjut ke Checkout
        </PrimaryButton>
      </ActionBar>
    </MobileFrame>
  );
}
