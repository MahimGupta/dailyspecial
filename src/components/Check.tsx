import { useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { dishById, linePrice, money } from "../data";
import { closedLine } from "../skin";
import { spring } from "../motion";
import { useStore, type Status } from "../store";

const statusWord: Record<Status, string> = {
  received: "Received",
  pass: "On the pass",
  served: "At the table",
};

export function Check() {
  const store = useStore();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const drag = useRef<{ y: number; h: number } | null>(null);
  const mine = store.tickets.find((t) => t.mine && t.status !== "served") ?? store.tickets.find((t) => t.mine);
  const count = store.lines.reduce((n, l) => n + l.qty, 0);
  const total = store.lines.reduce((n, l) => n + linePrice(l, store.priceOf) * l.qty, 0);
  const slip = params.get("slip");
  const raised = slip === "half" || slip === "full";
  const live = Boolean(count || store.pending || mine);

  useEffect(() => {
    if (!raised) return;
    if (count === 0 && !store.pending && !mine) setSlip("peek");
  }, [count, store.pending, mine, raised]);

  function setSlip(level: "peek" | "half" | "full") {
    const next = new URLSearchParams(location.search);
    if (level === "peek") {
      if ((location.state as { nav?: string } | null)?.nav === "slip") {
        navigate(-1);
        return;
      }
      next.delete("slip");
      navigate({ pathname: location.pathname, search: next.toString() }, { replace: true, state: location.state });
      return;
    }
    next.set("slip", level);
    const already = slip === "half" || slip === "full";
    navigate(
      { pathname: location.pathname, search: next.toString() },
      { replace: already, state: { ...(location.state as object), nav: "slip" } },
    );
  }

  function snap(height: number) {
    const full = window.innerHeight * 0.88;
    const half = window.innerHeight * 0.5;
    const peek = 88;
    const nearest = [
      { name: "peek" as const, px: peek },
      { name: "half" as const, px: half },
      { name: "full" as const, px: full },
    ].reduce((best, item) => (Math.abs(item.px - height) < Math.abs(best.px - height) ? item : best));
    setSlip(nearest.name);
  }

  if (store.role === "nia" || !live) return null;

  const height = slip === "full" ? "min(88dvh, 760px)" : slip === "half" ? "52dvh" : "5.5rem";
  const showReceipt = count === 0 && !store.pending && mine;

  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-chili bg-bone shadow-[0_-12px_40px_rgba(28,20,16,0.08)] lg:left-auto lg:right-0 lg:w-[44%]"
      animate={{ height }}
      transition={spring}
    >
      <button
        type="button"
        aria-label="Move the check"
        className="flex h-8 w-full items-center justify-center"
        onPointerDown={(e) => {
          drag.current = { y: e.clientY, h: e.currentTarget.parentElement?.getBoundingClientRect().height ?? 88 };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const next = Math.max(72, drag.current.h + (drag.current.y - e.clientY));
          const node = e.currentTarget.parentElement;
          if (node) node.style.height = `${next}px`;
        }}
        onPointerUp={(e) => {
          if (!drag.current) return;
          const next = Math.max(72, drag.current.h + (drag.current.y - e.clientY));
          drag.current = null;
          const node = e.currentTarget.parentElement;
          if (node) node.style.height = "";
          snap(next);
        }}
      >
        <span className="h-1 w-10 bg-ink/20" />
      </button>

      {!raised && (
        <button type="button" onClick={() => setSlip("half")} className="flex w-full items-baseline justify-between px-5 pb-4 text-left">
          {store.pending ? (
            <span>Add {dishById(store.pending.dishId)?.name}?</span>
          ) : count > 0 ? (
            <span className="num">
              {count} · {money(total)}
            </span>
          ) : (
            mine && (
              <>
                <span className="text-[11px] uppercase tracking-[0.16em] text-chili">{statusWord[mine.status]}</span>
                <span className="text-sm">{mine.name}</span>
              </>
            )
          )}
          <span className="text-sm text-mist">Open</span>
        </button>
      )}

      {raised && (
        <div className="h-[calc(100%-2rem)] overflow-y-auto px-5 pb-8">
          <div className="flex items-baseline justify-between">
            <h2 className="dish text-4xl leading-none">{showReceipt ? mine?.no : "The check"}</h2>
            <button type="button" onClick={() => setSlip("peek")} className="text-sm">
              {count || store.pending ? "Down" : "Back to the menu"}
            </button>
          </div>

          {store.pending && (
            <div className="mt-6">
              <p className="text-lg">Add {dishById(store.pending.dishId)?.name} to this check, or start another?</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => store.takePending("ticket")} className="min-h-11 bg-chili px-4 text-sm text-bone">
                  This check
                </button>
                <button type="button" onClick={() => store.takePending("new")} className="min-h-11 border border-line px-4 text-sm">
                  A new check
                </button>
                <button type="button" onClick={() => { store.clearPending(); setSlip("peek"); }} className="min-h-11 px-4 text-sm text-mist">
                  Cancel
                </button>
              </div>
            </div>
          )}

          {showReceipt && mine && (
            <Receipt />
          )}

          {count > 0 && (
            <>
              <ul className="mt-6">
                {store.lines.map((l) => {
                  const dish = dishById(l.dishId);
                  const labels = [...(dish?.changes ?? []), ...(dish?.addons ?? [])].filter((e) => [...l.changes, ...l.addons].includes(e.id));
                  return (
                    <li key={l.id} className="border-t border-line py-3">
                      <button
                        type="button"
                        className="flex w-full items-baseline justify-between gap-3 text-left"
                        onClick={() => {
                          const next = new URLSearchParams(location.search);
                          next.set("line", l.id);
                          navigate({ pathname: `/dish/${l.dishId}`, search: next.toString() });
                        }}
                      >
                        <span className="dish text-2xl leading-none">{dish?.name}</span>
                        <span className="num">{money(linePrice(l, store.priceOf) * l.qty)}</span>
                      </button>
                      {labels.length > 0 && <p className="mt-1 text-sm text-mist">{labels.map((e) => e.label).join(" · ")}</p>}
                      <div className="mt-2 flex gap-2 text-sm">
                        <button type="button" onClick={() => store.setQty(l.id, l.qty - 1)} className="h-9 w-9 border border-line">
                          −
                        </button>
                        <span className="num flex h-9 items-center">{l.qty}</span>
                        <button type="button" onClick={() => store.setQty(l.id, l.qty + 1)} className="h-9 w-9 border border-line">
                          +
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <label className="mt-4 block text-sm text-mist">
                A note to the kitchen
                <input value={store.note} onChange={(e) => store.setNote(e.target.value)} placeholder="No onion. The window table." className="mt-1 w-full border border-line bg-bone px-3 py-3 text-ink" />
              </label>
              <div className="mt-4 flex gap-2">
                {(["table", "pickup"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => store.setMode(m)} className={`px-3 py-2 text-sm ${store.mode === m ? "bg-ink text-bone" : "border border-line"}`}>
                    {m === "table" ? "Table 4" : "Pickup"}
                  </button>
                ))}
              </div>
              {store.mode === "pickup" && (
                <div className="mt-4">
                  <input value={store.name} onChange={(e) => store.setName(e.target.value)} placeholder="Name" className="w-full border border-line bg-bone px-3 py-3" />
                  <div className="mt-2 flex gap-2">
                    {["In 15 minutes", "In 30 minutes"].map((w) => (
                      <button key={w} type="button" onClick={() => store.setWhen(w)} className={`px-3 py-2 text-sm ${store.when === w ? "bg-ink text-bone" : "border border-line"}`}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {store.shut ? (
                <p className="mt-5 text-sm">{closedLine()}</p>
              ) : (
                <button
                  type="button"
                  disabled={count === 0 || (store.mode === "pickup" && !store.name.trim())}
                  onClick={() => {
                    store.send(total);
                    setSlip("half");
                  }}
                  className="mt-5 min-h-12 w-full bg-chili text-bone disabled:opacity-40"
                >
                  {store.mode === "table" ? "Send to the kitchen" : "Send for pickup"} · {money(total)}
                </button>
              )}
              <p className="mt-3 text-xs text-mist">This preview does not charge a card.</p>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
}

function Receipt() {
  const store = useStore();
  const mine = store.tickets.find((t) => t.mine);
  if (!mine) return null;
  return (
    <div className="mt-6">
      <p className="text-[11px] uppercase tracking-[0.18em] text-chili">{statusWord[mine.status]}</p>
      <p className="dish mt-3 text-5xl leading-none">{mine.name}</p>
      <p className="mt-3 text-mist">
        {mine.status === "served"
          ? mine.mode === "table"
            ? "At the table."
            : "Ready to pick up."
          : mine.status === "pass"
            ? "It is on the pass."
            : mine.mode === "table"
              ? "We will bring it."
              : `Pickup, ${mine.when}. We will call the name.`}
      </p>
      <ul className="mt-6">
        {mine.lines.map((l) => (
          <li key={l.id} className="flex justify-between border-t border-line py-2 text-sm">
            <span>
              {l.qty} · {dishById(l.dishId)?.name}
            </span>
            <span className="num">{money(linePrice(l, store.priceOf) * l.qty)}</span>
          </li>
        ))}
      </ul>
      {mine.note && <p className="mt-3 text-sm text-mist">{mine.note}</p>}
      <p className="num mt-4 text-lg">{money(mine.total)}</p>
    </div>
  );
}
