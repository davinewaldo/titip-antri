/**
 * Daftar email yang berhak masuk halaman Admin / Pihak Restoran.
 * Ganti/isi dengan email Google Anda (dan pihak restoran) di sini.
 * Perbandingan tidak peka huruf besar/kecil.
 *
 * Catatan keamanan: ini kontrol di sisi tampilan (agar menu & halaman admin
 * hanya muncul untuk admin). Data ulasan tetap dilindungi Firestore Rules.
 */
const ADMIN_EMAILS: string[] = [
  // Isi email admin di sini, contoh:
  // "namaanda@gmail.com",
];

/** Apakah email ini termasuk admin? */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  return ADMIN_EMAILS.map((x) => x.toLowerCase()).includes(e);
}

/**
 * Apakah daftar admin masih kosong?
 * Jika kosong, halaman Admin memperlakukan SIAPA PUN yang sudah login
 * sebagai admin (mode demo) -- supaya mudah dipakai saat presentasi tugas.
 * Setelah Anda isi minimal satu email, mode demo mati otomatis.
 */
export function adminListEmpty(): boolean {
  return ADMIN_EMAILS.length === 0;
}
