import { useNavigate } from "react-router-dom";
import { useStore } from "../store";

export function Showroom() {
  const { role, setRole } = useStore();
  const navigate = useNavigate();
  function choose(next: "guest" | "nia") {
    setRole(next);
    navigate("/");
  }
  return (
    <div className="fixed right-3 top-3 z-50 flex items-center border border-ink bg-bone text-sm">
      <span className="px-2 text-[10px] uppercase tracking-[0.16em] text-mist">Showroom</span>
      <button type="button" onClick={() => choose("guest")} className={`px-3 py-2 ${role === "guest" ? "bg-ink text-bone" : ""}`}>
        Guest
      </button>
      <button type="button" onClick={() => choose("nia")} className={`px-3 py-2 ${role === "nia" ? "bg-ink text-bone" : ""}`}>
        Nia
      </button>
    </div>
  );
}
