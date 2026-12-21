import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LayoutGroup } from "motion/react";
import { Check } from "./components/Check";
import { Showroom } from "./components/Showroom";
import { Dish } from "./pages/Dish";
import { Menu } from "./pages/Menu";
import { StoreProvider, useStore } from "./store";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <LayoutGroup>
          <Showroom />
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

function Header() {
  const { mode, name, role } = useStore();
  return (
    <header className="flex items-baseline justify-between px-5 py-4 pr-44">
      <p className="dish text-3xl">Marigold</p>
      <p className="text-[11px] uppercase tracking-[0.18em] text-mist">
        {role === "nia" ? "The pass" : mode === "pickup" ? name.trim() || "Pickup" : "Table 4"}
      </p>
    </header>
  );
}
