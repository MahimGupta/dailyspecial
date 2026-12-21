import { useNavigate } from "react-router-dom";
import { skins } from "../skin";
import { useStore } from "../store";

export function Showroom() {
  const { role, setRole, skin, setSkin, shut, toggleShut } = useStore();
  const look = skins[skin];
  const navigate = useNavigate();
  function choose(next: "guest" | "nia") {
    setRole(next);
    navigate("/");
  }
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex justify-end border-b border-line bg-bone text-sm">
      <button type="button" onClick={() => setSkin(skin === "marigold" ? "kiln" : "marigold")} className="px-3 py-2">
        {look.name}
      </button>
      <button type="button" onClick={toggleShut} className="px-3 py-2">
        {shut ? "Closed" : "Open"}
      </button>
      <span className="px-2 py-2 text-[10px] uppercase tracking-[0.16em] text-mist">Showroom</span>
      <button type="button" onClick={() => choose("guest")} className={`px-3 py-2 ${role === "guest" ? "bg-ink text-bone" : ""}`}>
        Guest
      </button>
      <button type="button" onClick={() => choose("nia")} className={`px-3 py-2 ${role === "nia" ? "bg-ink text-bone" : ""}`}>
        Nia
      </button>
    </div>
  );
}
