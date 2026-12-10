import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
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
 * Berlangganan ulasan satu restoran secara real-time (urut terbaru).
 * Memanggil `cb` setiap kali data berubah; kembalikan fungsi untuk berhenti.
 */
export function subscribeReviews(
  restaurantId: string,
  cb: (reviews: Review[]) => void
) {
  const q = query(
    collection(db, COL),
    where("restaurantId", "==", restaurantId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const rows: Review[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Review, "id">),
    }));
    cb(rows);
  });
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
