import { motion } from "motion/react";
import { dishById, money } from "../data";
import { closedLine } from "../skin";
import { spring } from "../motion";
import { useStore, type Line, type Status } from "../store";

const statusWord: Record<Status, string> = {
  received: "Received",
  pass: "On the pass",
  served: "At the table",
};

function unit(line: Line, priceOf: (id: string) => number) {
  const dish = dishById(line.dishId);
  if (!dish) return 0;
  const extra = [...line.changes, ...line.addons].reduce((n, id) => {
    const hit = [...dish.changes, ...dish.addons].find((e) => e.id === id);
    return n + (hit?.price ?? 0);
  }, 0);
  return priceOf(dish.id) + extra;
}

export function Check() {
  const store = useStore();
  const mine = store.tickets.find((t) => t.mine);
  const count = store.lines.reduce((n, l) => n + l.qty, 0);
  const total = store.lines.reduce((n, l) => n + unit(l, store.priceOf) * l.qty, 0);
  const canSend = store.mode === "table" || store.name.trim().length > 0;

  if (store.role === "nia") return null;
  if (!store.open && count === 0 && !mine) return null;

  return (
    <>
      {!store.open && count === 0 && mine && (
        <button type="button" onClick={() => store.setOpen(true)} className="fixed inset-x-4 bottom-4 z-40 border-t-2 border-chili bg-bone px-4 py-3 text-left">
          <span className="text-[11px] uppercase tracking-[0.16em] text-chili">{statusWord[mine.status]}</span>
          <span className="ml-3 text-sm">{mine.name}</span>
        </button>
      )}
      {!store.open && count > 0 && (
        <button type="button" onClick={() => store.setOpen(true)} className="fixed inset-x-4 bottom-4 z-40 border-t-2 border-chili bg-bone px-4 py-3 text-left shadow-sm">
          <span className="num">
            {count} · {money(total)}
          </span>
          <span className="ml-3 text-sm text-mist">Open the check</span>
        </button>
      )}
      {store.open && (
        <div className="fixed inset-0 z-40 bg-ink/30" onClick={() => store.setOpen(false)}>
          <motion.div
            initial={{ y: 24 }}
            animate={{ y: 0 }}
            transition={spring}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto bg-bone p-5 lg:left-auto lg:right-0 lg:top-14 lg:max-h-none lg:w-[420px]"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="dish text-4xl leading-none">{mine && count === 0 ? mine.no : "The check"}</h2>
              <button type="button" onClick={() => store.setOpen(false)} className="text-sm">
                Close
              </button>
            </div>

            {mine && count === 0 ? (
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
                  {mine.lines.map((l) => {
                    const dish = dishById(l.dishId);
                    return (
                      <li key={l.id} className="flex justify-between border-t border-line py-2 text-sm">
                        <span>
                          {l.qty} · {dish?.name}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="num mt-4 text-lg">{money(mine.total)}</p>
                <button type="button" onClick={() => store.setOpen(false)} className="mt-6 text-sm text-chili">
                  Back to the menu
                </button>
              </div>
            ) : (
              <div className="mt-6">
                <ul>
                  {store.lines.map((l) => {
                    const dish = dishById(l.dishId);
                    const labels = [...(dish?.changes ?? []), ...(dish?.addons ?? [])].filter((e) => [...l.changes, ...l.addons].includes(e.id));
                    return (
                      <li key={l.id} className="border-t border-line py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="dish text-2xl leading-none">{dish?.name}</p>
                          <p className="num">{money(unit(l, store.priceOf) * l.qty)}</p>
                        </div>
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
                  <input value={store.note} onChange={(e) => store.setNote(e.target.value)} className="mt-1 w-full border border-line bg-bone px-3 py-3 text-ink" placeholder="No onion. The window table." />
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
                  <button type="button" disabled={!canSend || count === 0} onClick={() => store.send(total)} className="mt-5 min-h-12 w-full bg-chili text-bone disabled:opacity-40">
                    {store.mode === "table" ? "Send to the kitchen" : "Send for pickup"} · {money(total)}
                  </button>
                )}
                <p className="mt-3 text-xs text-mist">This preview does not charge a card.</p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}
