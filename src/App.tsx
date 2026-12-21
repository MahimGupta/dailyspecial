import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { LayoutGroup } from "motion/react";
import { Check } from "./components/Check";
import { Showroom } from "./components/Showroom";
import { Dish } from "./pages/Dish";
import { Menu } from "./pages/Menu";
import { closedLine, skins } from "./skin";
import { StoreProvider, useStore } from "./store";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <LayoutGroup>
          <Showroom />
          <Look />
          <Header />
          <Routes>
            <Route path="/" element={<Menu />}>
              <Route path="dish/:id" element={<Dish />} />
            </Route>
          </Routes>
          <Check />
        </LayoutGroup>
      </BrowserRouter>
    </StoreProvider>
  );
}

function Look() {
  const { skin } = useStore();
  useEffect(() => {
    const look = skins[skin];
    document.documentElement.style.setProperty("--color-chili", look.chili);
    document.title = `${look.name} — today’s menu`;
  }, [skin]);
  return null;
}

function Header() {
  const { mode, name, role, shut, skin } = useStore();
  const look = skins[skin];
  return (
    <header className="px-5 pb-2 pt-16">
      <p className="poster pointer-events-none leading-none tracking-tight text-ink/20">Today</p>
      <div className="relative z-10 -mt-6 flex items-end justify-between lg:-mt-14">
        <p className="dish text-3xl">{look.name}</p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-mist">
          {role === "nia" ? "The pass" : mode === "pickup" ? name.trim() || "Pickup" : "Table 4"}
        </p>
      </div>
      {shut && role === "guest" && <p className="mt-3 text-sm">{closedLine()}</p>}
    </header>
  );
}
