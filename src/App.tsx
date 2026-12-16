import { Navigate, Route, Routes } from "react-router-dom";
import MasukPage from "./pages/MasukPage";
import EksplorPage from "./pages/EksplorPage";
import DetailPage from "./pages/DetailPage";
import PemesanPage from "./pages/PemesanPage";
import CheckoutPage from "./pages/CheckoutPage";
import TiketPage from "./pages/TiketPage";
import MenungguPage from "./pages/MenungguPage";
import DipanggilPage from "./pages/DipanggilPage";
import CheckinPage from "./pages/CheckinPage";
import AdminPage from "./pages/AdminPage";

/**
 * Rute aplikasi TitipAntri.
 * Login WhatsApp + OTP dihapus (diganti Login Google).
 * Alur: 01 Masuk -> Eksplor -> Detail -> Pemesan -> Checkout ->
 * Tiket -> Menunggu -> Dipanggil -> Check-in.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MasukPage />} />
      <Route path="/eksplor" element={<EksplorPage />} />
      <Route path="/detail" element={<DetailPage />} />
      <Route path="/pemesan" element={<PemesanPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/tiket" element={<TiketPage />} />
      <Route path="/menunggu" element={<MenungguPage />} />
      <Route path="/dipanggil" element={<DipanggilPage />} />
      <Route path="/checkin" element={<CheckinPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
