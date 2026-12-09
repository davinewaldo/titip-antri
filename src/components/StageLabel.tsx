/**
 * Label tahap (mis. "01 / 11 · SELAMAT DATANG) DINONAKTIFKAN atas permintaan.
 * Komponen sengaja tidak merender apa pun, sehingga label hilang di semua
 * halaman tanpa perlu mengubah tiap file halaman. Prop `children` tetap
 * diterima agar pemanggilan di halaman tidak error.
 */
export default function StageLabel(_props: { children: string }) {
  return null;
}
