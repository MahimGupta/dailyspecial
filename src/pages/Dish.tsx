import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { money } from "../data";
import { closedLine } from "../skin";
import { useEase } from "../ease";
import { useBoard, useStore } from "../store";

export function Dish() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const board = useBoard();
  const store = useStore();
  const dish = board.find((d) => d.id === id);
  const parent = (location.state as { parent?: string } | null)?.parent;
  const lineId = params.get("line") ?? undefined;
  const editing = store.lines.find((l) => l.id === lineId);
  const price = useEase(dish?.price ?? 0);
  const [changes, setChanges] = useState<string[]>(editing?.changes ?? []);
  const [addons, setAddons] = useState<string[]>(editing?.addons ?? []);
  const [asked, setAsked] = useState(false);
  const drag = useRef(0);

  useEffect(() => {
    const line = store.lines.find((l) => l.id === lineId);
    setChanges(line?.changes ?? []);
    setAddons(line?.addons ?? []);
    setAsked(false);
  }, [id, lineId]);

  function back() {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate({ pathname: "/", search: params.toString() });
  }

  function menu() {
    const next = new URLSearchParams(params);
    next.delete("line");
    next.delete("slip");
    navigate({ pathname: "/", search: next.toString() });
  }

  if (!dish) {
    return (
      <div className="bg-bone p-6">
        <p>That dish is not on the board.</p>
        <button type="button" onClick={menu} className="mt-4 text-chili">
          Back to the menu
        </button>
      </div>
    );
  }

  const pair = dish.pairing ? board.find((d) => d.id === dish.pairing) : undefined;
  const extra =
    dish.changes.filter((c) => changes.includes(c.id)).reduce((n, c) => n + c.price, 0) +
    dish.addons.filter((c) => addons.includes(c.id)).reduce((n, c) => n + c.price, 0);

  function toggle(list: string[], item: string, set: (next: string[]) => void) {
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  function openPair(pairId: string) {
    const next = new URLSearchParams(params);
    next.delete("line");
    next.set("focus", pairId);
    navigate(
      { pathname: `/dish/${pairId}`, search: next.toString() },
      { replace: Boolean(parent), state: { parent: parent ?? dish!.id } },
    );
  }

  function add() {
    const result = store.add(dish!.id, changes, addons, lineId);
    if (result === "replaced" || result === "no") {
      back();
      return;
    }
    const next = new URLSearchParams(params);
    next.delete("line");
    next.set("slip", "half");
    navigate({ pathname: location.pathname, search: next.toString() }, { state: { ...(location.state as object), nav: "slip" } });
  }

  return (
    <article className="sheet">
      <div className="h-1 bg-chili" />
      <div
        className="relative h-[52vh] lg:h-[46vh]"
        onPointerDown={(e) => {
          drag.current = e.clientY;
        }}
        onPointerUp={(e) => {
          if (e.clientY - drag.current > 90) back();
        }}
      >
        <motion.img layoutId={`plate-${dish.id}`} src={dish.photo} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/50 to-transparent p-5 text-bone">
          <p className="text-[11px] uppercase tracking-[0.18em]">{dish.id === store.special ? "Today’s special" : "On the board"}</p>
          <h1 className="dish mt-2 text-5xl leading-none">{dish.name}</h1>
          <p className="num mt-3 text-lg">{money(price + extra)}</p>
        </div>
        <div className="absolute left-4 top-4 flex gap-2">
          <button type="button" onClick={back} className="border-2 border-ink bg-bone px-3 py-2 text-sm shadow-[3px_3px_0_#141414]">
            Back
          </button>
          {parent && (
            <button type="button" onClick={menu} className="bg-bone px-3 py-2 text-sm">
              Menu
            </button>
          )}
        </div>
      </div>
      <div className="px-5 py-5 pb-32">
        <p className="max-w-md text-lg leading-snug">{dish.sentence}</p>
        {dish.soldOut && <p className="mt-4 text-sm">Gone for today. The kitchen is not sending any more.</p>}
        {dish.note && !dish.soldOut && <p className="mt-3 text-sm text-mist">{dish.note}</p>}
        <h2 className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">On the plate</h2>
        <ul className="mt-2">
          {dish.ingredients.map((item) => (
            <li key={item} className="border-t border-line py-2">
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm">{dish.allergens.length ? `Contains ${dish.allergens.join(", ").toLowerCase()}.` : "No allergen we list."}</p>
        <button type="button" onClick={() => setAsked((v) => !v)} className="mt-4 text-sm text-chili">
          What should I avoid?
        </button>
        {asked && (
          <p className="mt-2 max-w-md text-sm leading-relaxed">
            {dish.allergens.length ? `Contains ${dish.allergens.join(", ").toLowerCase()}.` : "Nothing on the list Nia wrote. If you are unsure, ask the kitchen."}
          </p>
        )}
        {!dish.soldOut && dish.changes.length > 0 && (
          <>
            <h2 className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">The kitchen will</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {dish.changes.map((c) => (
                <button key={c.id} type="button" onClick={() => toggle(changes, c.id, setChanges)} className={`px-3 py-2 text-sm ${changes.includes(c.id) ? "bg-ink text-bone" : "border border-line"}`}>
                  {c.label}
                  {c.price ? ` · ${money(c.price)}` : ""}
                </button>
              ))}
            </div>
          </>
        )}
        {!dish.soldOut && dish.addons.length > 0 && (
          <>
            <h2 className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">With it, if you want</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {dish.addons.map((c) => (
                <button key={c.id} type="button" onClick={() => toggle(addons, c.id, setAddons)} className={`px-3 py-2 text-sm ${addons.includes(c.id) ? "bg-ink text-bone" : "border border-line"}`}>
                  {c.label} · {money(c.price)}
                </button>
              ))}
            </div>
          </>
        )}
        {pair && !pair.soldOut && (
          <button type="button" onClick={() => openPair(pair.id)} className="mt-8 block w-full border-t border-line pt-4 text-left">
            <p className="text-[11px] uppercase tracking-[0.18em] text-mist">{parent ? "Instead" : "With it"}</p>
            <p className="dish mt-2 text-3xl leading-none">{pair.name}</p>
            {!parent && dish.pairingReason && <p className="mt-2 text-sm text-mist">{dish.pairingReason}</p>}
          </button>
        )}
        {store.role === "nia" ? (
          <div className="mt-8">
            <input
              aria-label={`${dish.name} price`}
              type="number"
              min={0}
              value={dish.price}
              onChange={(e) => store.setPrice(dish.id, Number(e.target.value) || 0)}
              className="num w-20 border border-line bg-bone px-2 py-2 text-right"
            />
            <button type="button" onClick={() => store.setGone(dish.id, !dish.soldOut)} className="mt-3 block text-sm text-chili">
              {dish.soldOut ? "Back on the board" : "Gone for today"}
            </button>
          </div>
        ) : (
          <>
            {!dish.soldOut && !store.shut && (
              <button type="button" onClick={add} className="mt-8 min-h-12 bg-chili px-5 text-bone">
                {lineId ? "Update the check" : "Add to the check"} · {money(price + extra)}
              </button>
            )}
            {!dish.soldOut && store.shut && <p className="mt-8 text-sm">{closedLine()}</p>}
          </>
        )}
      </div>
    </article>
  );
}
