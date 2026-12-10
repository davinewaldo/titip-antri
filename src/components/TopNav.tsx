import { ChevronLeft, UserRound, Utensils } from "lucide-react";
import logo from "/assets/titipantri-logo.png";
import { useAuth } from "../store/AuthContext";

type TopNavProps =
  | { variant: "brand" }
  | {
      variant: "back";
      title: string;
      onBack?: () => void;
    };

/**
 * Navigation bar 64px. Dua bentuk:
 *  - "brand": logo + wordmark TitipAntri (halaman welcome / eksplor)
 *  - "back" : chevron kiri + judul halaman (halaman dalam alur)
 * Tombol akun di kanan: menampilkan foto profil bila login Google,
 * klik = login (bila belum) / logout (bila sudah).
 */
export default function TopNav(props: TopNavProps) {
  const { user, loginWithGoogle, logout } = useAuth();

  const handleAccount = () => {
    if (user) {
      if (confirm("Keluar dari akun Google?")) logout();
    } else {
      loginWithGoogle().catch(() => {});
    }
  };

  return (
    <header className="flex h-16 w-full shrink-0 items-center gap-2.5 border-b border-line px-4">
      {props.variant === "brand" ? (
        <div className="flex min-w-0 flex-1 items-center gap-[7px]">
          <img
            src={logo}
            alt="TitipAntri"
            className="size-[30px] shrink-0 rounded-md"
          />
          <p className="font-display text-xl font-bold leading-none">
            Titip<span className="text-amber">Antri</span>
          </p>
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={props.onBack}
            aria-label="Kembali"
            className="grid size-5 shrink-0 place-items-center text-white"
          >
            <ChevronLeft className="size-5" />
          </button>
          <p className="truncate text-base font-semibold text-white">
            {props.title}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handleAccount}
        aria-label={user ? "Keluar" : "Masuk dengan Google"}
        title={user ? `Masuk sebagai ${user.displayName ?? "akun"}` : "Masuk dengan Google"}
        className="grid size-[30px] shrink-0 place-items-center overflow-hidden rounded-pill"
        style={{
          background: user
            ? "transparent"
            : props.variant === "brand"
              ? "#ffc174"
              : "transparent",
          border: !user && props.variant === "back" ? "1px solid #27272a" : "none",
        }}
      >
        {user && user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName ?? "Akun"}
            className="size-full object-cover"
          />
        ) : props.variant === "brand" && !user ? (
          <Utensils className="size-4 text-amber-ink" />
        ) : (
          <UserRound className="size-4 text-white" />
        )}
      </button>
    </header>
  );
}
