import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Line = {
  id: string;
  dishId: string;
  qty: number;
  changes: string[];
  addons: string[];
};

export type Sent = {
  no: string;
  mode: "table" | "pickup";
  name: string;
  when: string;
  note: string;
  lines: Line[];
  total: number;
};

type State = {
  lines: Line[];
  note: string;
  mode: "table" | "pickup";
  name: string;
  when: string;
  sent: Sent | null;
  open: boolean;
};

const KEY = "dailyspecial-v1";

const empty: State = { lines: [], note: "", mode: "table", name: "", when: "In 15 minutes", sent: null, open: false };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...(JSON.parse(raw) as State) };
  } catch {
    return empty;
  }
}

type Store = State & {
  setOpen: (open: boolean) => void;
  setNote: (note: string) => void;
  setMode: (mode: "table" | "pickup") => void;
  setName: (name: string) => void;
  setWhen: (when: string) => void;
  add: (dishId: string, changes?: string[], addons?: string[]) => void;
  setQty: (id: string, qty: number) => void;
  send: (total: number) => void;
  clearSent: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(load, []);
  const [lines, setLines] = useState(initial.lines);
  const [note, setNote] = useState(initial.note);
  const [mode, setMode] = useState(initial.mode);
  const [name, setName] = useState(initial.name);
  const [when, setWhen] = useState(initial.when);
  const [sent, setSent] = useState(initial.sent);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ lines, note, mode, name, when, sent }));
  }, [lines, note, mode, name, when, sent]);

  const value: Store = {
    lines,
    note,
    mode,
    name,
    when,
    sent,
    open,
    setOpen,
    setNote,
    setMode,
    setName,
    setWhen,
    add: (dishId, changes = [], addons = []) => {
      setSent(null);
      setLines((list) => {
        const key = JSON.stringify([dishId, changes, addons]);
        const found = list.find((l) => JSON.stringify([l.dishId, l.changes, l.addons]) === key);
        if (found) return list.map((l) => (l.id === found.id ? { ...l, qty: l.qty + 1 } : l));
        return [...list, { id: `l-${Date.now()}`, dishId, qty: 1, changes, addons }];
      });
      setOpen(true);
    },
    setQty: (id, qty) => setLines((list) => (qty < 1 ? list.filter((l) => l.id !== id) : list.map((l) => (l.id === id ? { ...l, qty } : l)))),
    send: (total) => {
      setSent({
        no: String(40 + Math.floor(Math.random() * 50)),
        mode,
        name: mode === "pickup" ? name.trim() : "Table 4",
        when: mode === "pickup" ? when : "At the table",
        note,
        lines,
        total,
      });
      setLines([]);
      setNote("");
      setOpen(true);
    },
    clearSent: () => setSent(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("store");
  return ctx;
}
