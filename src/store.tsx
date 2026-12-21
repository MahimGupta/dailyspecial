import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dishById, dishes, linePrice, specialId, type Dish } from "./data";
import { kitchenOpen, type SkinId } from "./skin";

export type Line = {
  id: string;
  dishId: string;
  qty: number;
  changes: string[];
  addons: string[];
};

export type Status = "received" | "pass" | "served";

export type Ticket = {
  id: string;
  no: string;
  mode: "table" | "pickup";
  name: string;
  when: string;
  note: string;
  lines: Line[];
  total: number;
  status: Status;
  mine: boolean;
};

type Pair = { id: string; reason: string };

export type Pending = { dishId: string; changes: string[]; addons: string[] };

const KEY = "dailyspecial-v2";

const seedTicket: Ticket = {
  id: "seed-table-2",
  no: "38",
  mode: "table",
  name: "Table 2",
  when: "At the table",
  note: "The window.",
  lines: [{ id: "seed-line", dishId: "eggs", qty: 1, changes: [], addons: [] }],
  total: 14,
  status: "received",
  mine: false,
};

type Saved = {
  role: "guest" | "nia";
  lines: Line[];
  note: string;
  mode: "table" | "pickup";
  name: string;
  when: string;
  tickets: Ticket[];
  prices: Record<string, number>;
  gone: Record<string, boolean>;
  sentences: Record<string, string>;
  pairings: Record<string, Pair>;
  special: string | null;
  skin: SkinId;
  forceShut: boolean | null;
};

const empty: Saved = {
  role: "guest",
  lines: [],
  note: "",
  mode: "table",
  name: "",
  when: "In 15 minutes",
  tickets: [seedTicket],
  prices: {},
  gone: {},
  sentences: {},
  pairings: {},
  special: specialId,
  skin: "marigold",
  forceShut: null,
};

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    return { ...empty, ...parsed, tickets: parsed.tickets?.length ? parsed.tickets : empty.tickets };
  } catch {
    return empty;
  }
}

type Store = Saved & {
  open: boolean;
  setOpen: (open: boolean) => void;
  setRole: (role: "guest" | "nia") => void;
  setNote: (note: string) => void;
  setMode: (mode: "table" | "pickup") => void;
  setName: (name: string) => void;
  setWhen: (when: string) => void;
  add: (dishId: string, changes?: string[], addons?: string[], lineId?: string) => "added" | "ask" | "replaced" | "no";
  takePending: (which: "ticket" | "new") => void;
  clearPending: () => void;
  pending: Pending | null;
  setQty: (id: string, qty: number) => void;
  send: (total: number) => void;
  setPrice: (id: string, price: number) => void;
  setGone: (id: string, gone: boolean) => void;
  setSentence: (id: string, sentence: string) => void;
  setPairing: (id: string, pair: Pair | null) => void;
  setSpecial: (id: string | null) => void;
  setSkin: (skin: SkinId) => void;
  toggleShut: () => void;
  shut: boolean;
  setStatus: (id: string, status: Status) => void;
  priceOf: (id: string) => number;
  isGone: (id: string) => boolean;
  resolve: (dish: Dish) => Dish;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(load, []);
  const [role, setRole] = useState(initial.role);
  const [lines, setLines] = useState(initial.lines);
  const [note, setNote] = useState(initial.note);
  const [mode, setMode] = useState(initial.mode);
  const [name, setName] = useState(initial.name);
  const [when, setWhen] = useState(initial.when);
  const [tickets, setTickets] = useState(initial.tickets);
  const [prices, setPrices] = useState(initial.prices);
  const [gone, setGoneMap] = useState(initial.gone);
  const [sentences, setSentences] = useState(initial.sentences);
  const [pairings, setPairings] = useState(initial.pairings);
  const [special, setSpecial] = useState<string | null>(initial.special);
  const [skin, setSkin] = useState<SkinId>(initial.skin ?? "marigold");
  const [forceShut, setForceShut] = useState<boolean | null>(initial.forceShut ?? null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const shut = forceShut ?? !kitchenOpen();

  useEffect(() => {
    const saved: Saved = { role, lines, note, mode, name, when, tickets, prices, gone, sentences, pairings, special, skin, forceShut };
    localStorage.setItem(KEY, JSON.stringify(saved));
  }, [role, lines, note, mode, name, when, tickets, prices, gone, sentences, pairings, special, skin, forceShut]);

  function priceOf(id: string) {
    const dish = dishById(id);
    return prices[id] ?? dish?.price ?? 0;
  }

  function isGone(id: string) {
    if (id in gone) return gone[id];
    return dishById(id)?.soldOut ?? false;
  }

  function resolve(dish: Dish): Dish {
    const pair = pairings[dish.id];
    return {
      ...dish,
      price: prices[dish.id] ?? dish.price,
      soldOut: dish.id in gone ? gone[dish.id] : dish.soldOut,
      sentence: sentences[dish.id] ?? dish.sentence,
      pairing: pair ? pair.id : dish.pairing,
      pairingReason: pair ? pair.reason : dish.pairingReason,
    };
  }

  const value: Store = {
    role,
    lines,
    note,
    mode,
    name,
    when,
    tickets,
    prices,
    gone,
    sentences,
    pairings,
    special,
    skin,
    forceShut,
    open,
    pending,
    setOpen,
    setRole,
    setNote,
    setMode,
    setName,
    setWhen,
    add: (dishId, changes = [], addons = [], lineId) => {
      if (shut || isGone(dishId)) return "no";
      if (lineId) {
        setLines((list) => list.map((l) => (l.id === lineId ? { ...l, dishId, changes, addons } : l)));
        return "replaced";
      }
      const live = tickets.find((t) => t.mine && t.status !== "served");
      if (live && lines.length === 0) {
        setPending({ dishId, changes, addons });
        return "ask";
      }
      setLines((list) => {
        const key = JSON.stringify([dishId, changes, addons]);
        const found = list.find((l) => JSON.stringify([l.dishId, l.changes, l.addons]) === key);
        if (found) return list.map((l) => (l.id === found.id ? { ...l, qty: l.qty + 1 } : l));
        return [...list, { id: `l-${Date.now()}`, dishId, qty: 1, changes, addons }];
      });
      return "added";
    },
    takePending: (which) => {
      if (!pending) return;
      const made: Line = { id: `l-${Date.now()}`, dishId: pending.dishId, qty: 1, changes: pending.changes, addons: pending.addons };
      if (which === "new") {
        setLines((list) => [...list, made]);
        setPending(null);
        return;
      }
      const live = tickets.find((t) => t.mine && t.status !== "served");
      if (!live) {
        setLines((list) => [...list, made]);
        setPending(null);
        return;
      }
      const total = linePrice(made, priceOf);
      setTickets((list) => list.map((t) => (t.id === live.id ? { ...t, lines: [...t.lines, made], total: t.total + total } : t)));
      setPending(null);
    },
    clearPending: () => setPending(null),
    setQty: (id, qty) => setLines((list) => (qty < 1 ? list.filter((l) => l.id !== id) : list.map((l) => (l.id === id ? { ...l, qty } : l)))),
    send: (total) => {
      if (shut || lines.length === 0) return;
      const ticket: Ticket = {
        id: `t-${Date.now()}`,
        no: String(40 + Math.floor(Math.random() * 50)),
        mode,
        name: mode === "pickup" ? name.trim() : "Table 4",
        when: mode === "pickup" ? when : "At the table",
        note,
        lines,
        total,
        status: "received",
        mine: true,
      };
      setTickets((list) => [ticket, ...list]);
      setLines([]);
      setNote("");
      setOpen(true);
    },
    setPrice: (id, price) => setPrices((map) => ({ ...map, [id]: price })),
    setGone: (id, next) => setGoneMap((map) => ({ ...map, [id]: next })),
    setSentence: (id, sentence) => setSentences((map) => ({ ...map, [id]: sentence })),
    setPairing: (id, pair) =>
      setPairings((map) => {
        const next = { ...map };
        if (!pair) delete next[id];
        else next[id] = pair;
        return next;
      }),
    setSpecial,
    setSkin,
    toggleShut: () => setForceShut(shut ? false : true),
    shut,
    setStatus: (id, status) => setTickets((list) => list.map((t) => (t.id === id ? { ...t, status } : t))),
    priceOf,
    isGone,
    resolve,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("store");
  return ctx;
}

export function useBoard() {
  const { prices, gone, sentences, pairings } = useStore();
  return useMemo(
    () =>
      dishes.map((dish) => {
        const pair = pairings[dish.id];
        return {
          ...dish,
          price: prices[dish.id] ?? dish.price,
          soldOut: dish.id in gone ? gone[dish.id] : dish.soldOut,
          sentence: sentences[dish.id] ?? dish.sentence,
          pairing: pair ? pair.id : dish.pairing,
          pairingReason: pair ? pair.reason : dish.pairingReason,
        };
      }),
    [prices, gone, sentences, pairings],
  );
}
