import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { User } from "firebase/auth";

/** Satu pesanan/antrean yang tersimpan di Firestore. */
export type Order = {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  restaurantName: string;
  guestCount: number;
  area: string;
  note: string;
  queueCode: string;
  ticketId: string;
  status: string; // "menunggu" | "dipanggil" | "selesai"
  createdAt: Timestamp | null;
};

/** Data yang dikirim saat membuat pesanan baru (tanpa id/createdAt). */
export type NewOrder = {
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  restaurantName: string;
  guestCount: number;
  area: string;
  note: string;
  queueCode: string;
  ticketId: string;
};

const COL = "orders";

/**
 * Simpan satu pesanan ke Firestore saat pengguna menyelesaikan checkout.
 * Hanya berjalan bila pengguna sudah login Google.
 */
export async function addOrder(user: User, data: NewOrder) {
  await addDoc(collection(db, COL), {
    ...data,
    userId: user.uid,
    status: "menunggu",
    createdAt: serverTimestamp(),
  });
}

/**
 * Berlangganan SEMUA pesanan (untuk panel admin), real-time.
 * Tanpa `orderBy` (hindari composite index); urut terbaru di klien.
 */
export function subscribeAllOrders(
  cb: (orders: Order[]) => void,
  onError?: (e: unknown) => void
) {
  return onSnapshot(
    collection(db, COL),
    (snap) => {
      const rows: Order[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, "id">),
      }));
      rows.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        const tb = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        return tb - ta;
      });
      cb(rows);
    },
    (err) => {
      console.error("Gagal membaca pesanan:", err);
      onError?.(err);
    }
  );
}

/** Ubah status satu pesanan (admin menandai Dipanggil / Selesai). */
export async function updateOrderStatus(orderId: string, status: string) {
  await updateDoc(doc(db, COL, orderId), { status });
}
