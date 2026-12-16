import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import type { User } from "firebase/auth";

/** Satu ulasan restoran. */
export type Review = {
  id: string;
  restaurantId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  rating: number; // 1..5
  comment: string;
  createdAt: Timestamp | null;
};

const COL = "reviews";

/**
 * Berlangganan ulasan satu restoran secara real-time.
 * Query HANYA memakai `where` (tidak `orderBy`) agar tidak perlu composite
 * index di Firestore -- urutan terbaru dikerjakan di sisi klien.
 */
export function subscribeReviews(
  restaurantId: string,
  cb: (reviews: Review[]) => void,
  onError?: (e: unknown) => void
) {
  const q = query(collection(db, COL), where("restaurantId", "==", restaurantId));
  return onSnapshot(
    q,
    (snap) => {
      const rows: Review[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Review, "id">),
      }));
      // Urutkan terbaru dulu di klien (createdAt bisa null sesaat setelah kirim).
      rows.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        const tb = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        return tb - ta;
      });
      cb(rows);
    },
    (err) => {
      console.error("Gagal membaca ulasan:", err);
      onError?.(err);
    }
  );
}

/**
 * Berlangganan SEMUA ulasan dari semua restoran (untuk halaman Admin).
 * Tidak memakai `orderBy` (hindari composite index); urut terbaru di klien.
 */
export function subscribeAllReviews(
  cb: (reviews: Review[]) => void,
  onError?: (e: unknown) => void
) {
  return onSnapshot(
    collection(db, COL),
    (snap) => {
      const rows: Review[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Review, "id">),
      }));
      rows.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        const tb = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
        return tb - ta;
      });
      cb(rows);
    },
    (err) => {
      console.error("Gagal membaca semua ulasan:", err);
      onError?.(err);
    }
  );
}

/** Tulis satu ulasan baru ke Firestore (hanya untuk user yang sudah login). */
export async function addReview(
  user: User,
  restaurantId: string,
  rating: number,
  comment: string
) {
  await addDoc(collection(db, COL), {
    restaurantId,
    userId: user.uid,
    userName: user.displayName ?? "Pengguna",
    userPhoto: user.photoURL ?? "",
    rating,
    comment: comment.trim(),
    createdAt: serverTimestamp(),
  });
}

/** Hapus satu ulasan (moderasi admin). */
export async function deleteReview(reviewId: string) {
  await deleteDoc(doc(db, COL, reviewId));
}
