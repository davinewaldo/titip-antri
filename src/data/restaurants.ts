import type { Restaurant } from "../store/BookingContext";

/**
 * Daftar restoran viral / populer di Surabaya & Malang.
 * Data nama, rating, kategori, alamat, dan kisaran harga dari input pengguna.
 * `kind` dipetakan ke 2 filter aplikasi: "Fine Dining" atau "Kuliner Legenda".
 * Foto memakai aset yang sudah ada di /public/assets (dirotasi).
 */

// Perkiraan estimasi antre berdasarkan popularitas (angka contoh).
const ESTIMATES = ["10–15 menit", "15–20 menit", "20–30 menit", "30–45 menit"];

/**
 * Gambar restoran dibuat LANGSUNG sebagai SVG (data-URI) -- tanpa internet,
 * tidak akan broken, legal. Tiap restoran dapat warna gradien berbeda
 * (dari id) + ikon piring & sendok-garpu. Fine Dining vs Kuliner Legenda
 * memakai palet warna yang sedikit berbeda.
 */
function photoFor(id: string, kind: "Fine Dining" | "Kuliner Legenda"): string {
  const h = Array.from(id).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const base = kind === "Fine Dining" ? h : (h + 180) % 360;
  const c1 = `hsl(${base} 55% 32%)`;
  const c2 = `hsl(${(base + 40) % 360} 60% 18%)`;
  const plate = "#f4e9d8";
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
  </linearGradient></defs>
  <rect width="400" height="300" fill="url(#g)"/>
  <circle cx="200" cy="150" r="78" fill="${plate}" opacity="0.95"/>
  <circle cx="200" cy="150" r="60" fill="none" stroke="${c2}" stroke-width="3" opacity="0.5"/>
  <circle cx="200" cy="150" r="30" fill="${c1}" opacity="0.85"/>
  <rect x="116" y="120" width="5" height="60" rx="2.5" fill="${plate}"/>
  <rect x="279" y="120" width="5" height="60" rx="2.5" fill="${plate}"/>
  <rect x="274" y="120" width="5" height="22" rx="2.5" fill="${plate}"/>
  <rect x="284" y="120" width="5" height="22" rx="2.5" fill="${plate}"/>
</svg>`.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

type Seed = {
  id: string;
  name: string;
  kind: "Fine Dining" | "Kuliner Legenda";
  rating: string;
  price: string;
  address: string;
  city: "Surabaya" | "Malang";
};

const SEEDS: Seed[] = [
  // ---------------- SURABAYA ----------------
  { id: "union-pakuwon", name: "UNION Pakuwon Mall", kind: "Fine Dining", rating: "4.7", price: "± Rp250.000", address: "LG, Pakuwon Mall, Jl. Puncak Indah Lontar II No.2, Wiyung, Surabaya", city: "Surabaya" },
  { id: "monsieur-spoon-pakuwon", name: "Monsieur Spoon Pakuwon Mall", kind: "Kuliner Legenda", rating: "4.6", price: "Rp75.000–225.000", address: "Pakuwon Mall, Jl. Mayjend Jonosewojo No.2 Lt GF, Wiyung, Surabaya", city: "Surabaya" },
  { id: "monsieur-spoon-galaxy", name: "Monsieur Spoon Galaxy Mall", kind: "Kuliner Legenda", rating: "4.9", price: "Rp75.000–200.000", address: "Galaxy Mall, Jl. Dharmahusada Indah Timur No.35-37, Mulyorejo, Surabaya", city: "Surabaya" },
  { id: "osteria-gia", name: "Osteria GIA Surabaya", kind: "Fine Dining", rating: "4.9", price: "± Rp250.000", address: "Jl. Mayjend Jonosewojo No.9, Dukuhpakis, Surabaya", city: "Surabaya" },
  { id: "domicile", name: "Domicile Kitchen & Lounge", kind: "Fine Dining", rating: "4.6", price: "Upscale", address: "Jl. Sumatera No.35, Gubeng, Surabaya", city: "Surabaya" },
  { id: "social-spoon", name: "Social Spoon | Fusion Brasserie", kind: "Fine Dining", rating: "4.9", price: "Rp75.000–150.000", address: "Jl. Sulawesi No.59 & 61, Gubeng, Surabaya", city: "Surabaya" },
  { id: "tobys-pakuwon", name: "Toby's Estate Pakuwon Mall", kind: "Kuliner Legenda", rating: "4.6", price: "Kafe", address: "PM Home Pro GF, Jl. Puncak Indah Lontar II, Wiyung, Surabaya", city: "Surabaya" },
  { id: "tobys-tunjungan", name: "Toby's Estate Tunjungan Plaza", kind: "Kuliner Legenda", rating: "4.6", price: "Kafe", address: "Tunjungan Plaza 5 L.UG, Jl. Embong Malang No.4, Tegalsari, Surabaya", city: "Surabaya" },
  { id: "tobys-pcm", name: "Toby's Estate Pakuwon City Mall", kind: "Kuliner Legenda", rating: "4.5", price: "Rp50.000–75.000", address: "Jl. Kejawan Putih Mutiara X No.17, Mulyorejo, Surabaya", city: "Surabaya" },
  { id: "maison-feerie-tp", name: "Maison Féerie Boulangerie (TP)", kind: "Kuliner Legenda", rating: "4.5", price: "Rp25.000–50.000", address: "Tunjungan Plaza, Jl. Embong Malang No.5-6, Tegalsari, Surabaya", city: "Surabaya" },
  { id: "maison-feerie-pakuwon", name: "Maison Féerie Pakuwon Mall", kind: "Kuliner Legenda", rating: "4.3", price: "Rp25.000–50.000", address: "Level B1, Pakuwon Mall, Jl. Mayjend Jonosewojo No.2, Wiyung, Surabaya", city: "Surabaya" },
  { id: "carnis-gubeng", name: "CARNIS Gubeng", kind: "Fine Dining", rating: "4.6", price: "Rp75.000–150.000", address: "Jl. Raya Gubeng No.96, Gubeng, Surabaya", city: "Surabaya" },
  { id: "monopole-darmo", name: "Monopole Coffee Lab (Darmo Permai)", kind: "Kuliner Legenda", rating: "4.5", price: "Rp50.000–125.000", address: "Jl. Raya Darmo Permai I No.38, Dukuhpakis, Surabaya", city: "Surabaya" },
  { id: "monopole-graha", name: "Monopole Coffee Lab (Graha Famili)", kind: "Kuliner Legenda", rating: "4.6", price: "Rp75.000–100.000", address: "Jl. Boulevard Famili Utara, Wiyung, Surabaya", city: "Surabaya" },
  { id: "cocari", name: "Cocari AYCE Yakiniku Shabu-Shabu", kind: "Kuliner Legenda", rating: "4.7", price: "Rp175.000–200.000", address: "Jl. Pajajaran Dalam, Keputran, Tegalsari, Surabaya", city: "Surabaya" },
  { id: "kakkoii", name: "Kakkoii AYCE Japanese BBQ (Manyar)", kind: "Kuliner Legenda", rating: "4.8", price: "Rp150.000–225.000", address: "Jl. Manyar Kertoarjo No.110, Mulyorejo, Surabaya", city: "Surabaya" },
  { id: "hachi-grill", name: "Hachi Grill Surabaya", kind: "Kuliner Legenda", rating: "4.9", price: "AYCE", address: "Jl. Basuki Rahmat No.93-105, Genteng, Surabaya", city: "Surabaya" },
  { id: "bul-grill", name: "Bul Grill Resto AYCE", kind: "Kuliner Legenda", rating: "4.6", price: "Rp125.000–150.000", address: "Jl. Taman Bungkul No.19, Wonokromo, Surabaya", city: "Surabaya" },
  { id: "ikon-ayce", name: "Ikon All You Can Eat", kind: "Kuliner Legenda", rating: "4.8", price: "Rp125.000–150.000", address: "Jl. Kertajaya No.42a, Gubeng, Surabaya", city: "Surabaya" },
  { id: "kahyangan", name: "Kahyangan Resto", kind: "Kuliner Legenda", rating: "4.7", price: "Rp50.000–150.000", address: "Jl. Puri Widya Kencana LL, Lakarsantri, Surabaya", city: "Surabaya" },
  { id: "mang-engking-sby", name: "Gubug Makan Mang Engking (Yani Golf)", kind: "Kuliner Legenda", rating: "4.6", price: "Rp50.000–175.000", address: "Jl. Golf 1 Surabaya, Dukuhpakis, Surabaya", city: "Surabaya" },
  { id: "arumanis", name: "Arumanis Restaurant", kind: "Kuliner Legenda", rating: "4.6", price: "Buffet", address: "Jl. Jenderal Basuki Rachmat No.106-128, Genteng, Surabaya", city: "Surabaya" },
  { id: "dining-club", name: "Dining Club", kind: "Fine Dining", rating: "4.9", price: "Fine Dining", address: "Jl. Jawa No.6, Gubeng, Surabaya", city: "Surabaya" },
  { id: "de-soematra-1910", name: "de Soematra 1910", kind: "Fine Dining", rating: "4.7", price: "± Rp250.000", address: "Jl. Sumatera No.75, Gubeng, Surabaya", city: "Surabaya" },
  { id: "ledoyen", name: "Ledoyen French Dining", kind: "Fine Dining", rating: "4.8", price: "± Rp250.000", address: "Jl. Imam Bonjol No.78, Tegalsari, Surabaya", city: "Surabaya" },
  { id: "confit", name: "CONFIT", kind: "Fine Dining", rating: "4.5", price: "Fine Dining", address: "Jl. R.A Kartini No.69, Tegalsari, Surabaya", city: "Surabaya" },
  { id: "sura-hamburg", name: "SURA Korean Hamburg Steak (Pakuwon Mall)", kind: "Kuliner Legenda", rating: "4.9", price: "Mal", address: "Pakuwon Mall, Jl. Puncak Indah Lontar II No.2, Wiyung, Surabaya", city: "Surabaya" },
  { id: "soi-sabai", name: "Soi Sabai Pakuwon Mall", kind: "Kuliner Legenda", rating: "4.8", price: "Rp75.000–100.000", address: "Food Society, Pakuwon Mall Level 2, Wiyung, Surabaya", city: "Surabaya" },
  { id: "solsot", name: "Solsot Pakuwon Mall", kind: "Kuliner Legenda", rating: "4.6", price: "Rp100.000–200.000", address: "Pakuwon Mall Level 2 Unit 71, Wiyung, Surabaya", city: "Surabaya" },
  { id: "marugame-pcm", name: "Marugame Udon Pakuwon City Mall", kind: "Kuliner Legenda", rating: "4.7", price: "Rp50.000–75.000", address: "Pakuwon City Mall, Mulyorejo, Surabaya", city: "Surabaya" },
  { id: "serodja", name: "Serodja Authentic Indonesia Food", kind: "Kuliner Legenda", rating: "4.9", price: "Rp50.000–75.000", address: "Jl. Galaxi Bumi Permai No.3B Blk G6, Sukolilo, Surabaya", city: "Surabaya" },
  { id: "dadar-beredar", name: "Dadar Beredar Surabaya", kind: "Kuliner Legenda", rating: "4.7", price: "Rp25.000–50.000", address: "Jl. Kusuma Bangsa No.78, Genteng, Surabaya", city: "Surabaya" },

  // ---------------- MALANG ----------------
  { id: "djati-lounge", name: "Djati Lounge", kind: "Fine Dining", rating: "4.6", price: "Rp75.000–225.000", address: "Jl. Greenwood Golf Utama No.49, Pakis, Kab. Malang", city: "Malang" },
  { id: "madame-wang", name: "Madame Wang Secret Garden", kind: "Fine Dining", rating: "4.5", price: "Rp25.000–50.000", address: "Jl. Telomoyo No.12, Gading Kasri, Klojen, Malang", city: "Malang" },
  { id: "hungry-kitten", name: "Hungry Kitten Steakhouse Grill", kind: "Fine Dining", rating: "4.6", price: "Steakhouse", address: "Jl. Merbabu No.29, Oro-oro Dowo, Klojen, Malang", city: "Malang" },
  { id: "holycow-afit", name: "Holycow! Steakhouse by Chef Afit", kind: "Fine Dining", rating: "4.6", price: "Rp100.000–250.000", address: "Jl. Guntur No.19, Oro-oro Dowo, Klojen, Malang", city: "Malang" },
  { id: "cow-cow", name: "Cow Cow Steak", kind: "Fine Dining", rating: "4.8", price: "Rp50.000–175.000", address: "Jl. Simpang Wilis Indah No.3, Gading Kasri, Klojen, Malang", city: "Malang" },
  { id: "steak-kajoetangan", name: "Steak Kajoetangan Malang", kind: "Fine Dining", rating: "4.9", price: "Rp50.000–75.000", address: "Jl. Jenderal Basuki Rahmat No.24F, Kauman, Klojen, Malang", city: "Malang" },
  { id: "brasa", name: "BRASA Coffee & Eatery", kind: "Kuliner Legenda", rating: "5.0", price: "Rp25.000–100.000", address: "Jl. Pasar Besar Square No.124 kav 27, Klojen, Malang", city: "Malang" },
  { id: "javanine", name: "Javanine Resto", kind: "Kuliner Legenda", rating: "4.6", price: "Rp50.000–150.000", address: "Jl. Pahlawan Trip No.5 Blok A, Oro-oro Dowo, Klojen, Malang", city: "Malang" },
  { id: "ibc-malang", name: "Ikan Bakar Cianjur Malang", kind: "Kuliner Legenda", rating: "4.5", price: "Rp50.000–150.000", address: "Jl. Simpang Balapan No.5, Oro-oro Dowo, Klojen, Malang", city: "Malang" },
  { id: "rm-kertanegara", name: "Rumah Makan Kertanegara", kind: "Kuliner Legenda", rating: "4.5", price: "Rp50.000–75.000", address: "Jl. Kertanegara No.1, Klojen, Malang", city: "Malang" },
  { id: "harmoni", name: "Harmoni Cafe & Resto", kind: "Kuliner Legenda", rating: "4.5", price: "Rp25.000–75.000", address: "Jl. Bromo No.44, Oro-oro Dowo, Klojen, Malang", city: "Malang" },
  { id: "simpang-luwe", name: "Simpang Luwe Cafe & Resto", kind: "Kuliner Legenda", rating: "4.4", price: "Rp25.000–50.000", address: "Jl. Letjen Sutoyo No.2, Rampal Celaket, Klojen, Malang", city: "Malang" },
  { id: "dialoogi", name: "Dialoogi Signature Restaurant", kind: "Fine Dining", rating: "4.6", price: "Rp75.000–225.000", address: "Jl. Bandung No.40, Penanggungan, Klojen, Malang", city: "Malang" },
  { id: "nine-house", name: "Nine House Kitchen Alfresco", kind: "Fine Dining", rating: "4.6", price: "Rp50.000–150.000", address: "Jl. Tangkuban Perahu No.9, Kauman, Klojen, Malang", city: "Malang" },
  { id: "odette", name: "ODETTE Buffet Lounge & Dining", kind: "Fine Dining", rating: "4.8", price: "± Rp250.000", address: "Jl. Sunandar Priyo Sudarmo No.30, Blimbing, Malang", city: "Malang" },
  { id: "pepper-lunch-mog", name: "Pepper Lunch MOG Malang", kind: "Kuliner Legenda", rating: "4.9", price: "Rp75.000–125.000", address: "Mal Olympic Garden, Jl. Kawi No.24, Klojen, Malang", city: "Malang" },
  { id: "gang-djangkrik", name: "Depot Gang Djangkrik", kind: "Kuliner Legenda", rating: "4.5", price: "Rp50.000–100.000", address: "Jl. Letjen Sutoyo No.136, Blimbing, Malang", city: "Malang" },
  { id: "after-5ive", name: "After 5ive", kind: "Fine Dining", rating: "4.4", price: "Rp75.000–100.000", address: "Jl. Letjen Sutoyo, Rampal Celaket, Klojen, Malang", city: "Malang" },
  { id: "sky-room", name: "Sky Room Rooftop Cafe", kind: "Kuliner Legenda", rating: "4.5", price: "Rooftop", address: "Jl. Dr. Cipto No.11, Rampal Celaket, Klojen, Malang", city: "Malang" },
];

export const RESTAURANTS: Restaurant[] = SEEDS.map((s, i) => ({
  id: s.id,
  name: s.name,
  category: s.kind,
  rating: s.rating,
  address: s.address,
  priceTier: s.price,
  estimate: ESTIMATES[i % ESTIMATES.length],
  city: s.city,
  photo: photoFor(s.id, s.kind),
}));

/** Kategori filter yang tersedia. */
export const CATEGORIES = ["Semua", "Fine Dining", "Kuliner Legenda"] as const;

/** Kota/lokasi yang tersedia. */
export const CITIES = ["Surabaya", "Malang"] as const;
