import { useState } from "react";
import { dishById, draftSentence, money, suggestPairing } from "../data";
import { useStore, type Status } from "../store";

const word: Record<Status, string> = {
  received: "Received",
  pass: "On the pass",
  served: "Served",
};

export function Pass() {
  const store = useStore();
  const [pick, setPick] = useState(store.special ?? "greens");
  const [draft, setDraft] = useState<string | null>(null);
  const [pairDraft, setPairDraft] = useState<{ id: string; reason: string } | null>(null);
  const dish = dishById(pick);

  return (
    <div className="border-b border-line px-5 py-5">
      <p className="text-[11px] uppercase tracking-[0.18em] text-mist">Tickets</p>
      <ul className="mt-3">
        {store.tickets.map((ticket) => (
          <li key={ticket.id} className="border-t border-line py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="dish text-2xl leading-none">
                {ticket.no} · {ticket.name}
              </p>
              <p className="num text-sm">{money(ticket.total)}</p>
            </div>
            <p className="mt-1 text-sm text-mist">
              {ticket.lines.map((l) => `${l.qty} ${dishById(l.dishId)?.name ?? ""}`).join(", ")}
              {ticket.note ? ` · ${ticket.note}` : ""}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <p className={`text-[11px] uppercase tracking-[0.16em] ${ticket.status === "received" ? "text-chili" : "text-mist"}`}>{word[ticket.status]}</p>
              {ticket.status === "received" && (
                <button type="button" onClick={() => store.setStatus(ticket.id, "pass")} className="min-h-10 bg-ink px-3 text-sm text-bone">
                  On the pass
                </button>
              )}
              {ticket.status === "pass" && (
                <button type="button" onClick={() => store.setStatus(ticket.id, "served")} className="min-h-10 bg-ink px-3 text-sm text-bone">
                  Served
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">Today’s special</p>
      <p className="mt-2 text-sm">{store.special ? `${dishById(store.special)?.name} is at the top.` : "Nothing at the top."}</p>
      <label className="mt-3 block text-sm text-mist">
        Put a dish at the top
        <select value={pick} onChange={(e) => setPick(e.target.value)} className="mt-1 w-full border border-line bg-bone px-3 py-3 text-ink">
          {["chicken", "eggs", "oats", "greens", "grain", "mushrooms", "trout", "bitter", "olives", "coffee", "latte", "soda"].map((id) => (
            <option key={id} value={id}>
              {dishById(id)?.name}
            </option>
          ))}
        </select>
      </label>
      {dish && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setDraft(draftSentence(dish))} className="px-3 py-2 text-sm text-chili">
            Write the sentence
          </button>
          <button
            type="button"
            onClick={() => setPairDraft(suggestPairing(dish, store.isGone))}
            className="px-3 py-2 text-sm text-chili"
          >
            Suggest a pairing
          </button>
        </div>
      )}
      {draft && (
        <div className="mt-3 border border-line p-3">
          <p className="text-sm">{draft}</p>
          <div className="mt-2 flex gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                store.setSentence(pick, draft);
                setDraft(null);
              }}
            >
              Use
            </button>
            <button type="button" onClick={() => setDraft(null)} className="text-mist">
              Clear
            </button>
          </div>
        </div>
      )}
      {pairDraft && dishById(pairDraft.id) && (
        <div className="mt-3 border border-line p-3">
          <p className="text-sm">
            {dishById(pairDraft.id)?.name}. {pairDraft.reason}
          </p>
          <div className="mt-2 flex gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                store.setPairing(pick, pairDraft);
                setPairDraft(null);
              }}
            >
              Use
            </button>
            <button type="button" onClick={() => setPairDraft(null)} className="text-mist">
              Clear
            </button>
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => store.setSpecial(pick)} className="min-h-11 bg-chili px-4 text-sm text-bone">
          Put it at the top
        </button>
        <button type="button" onClick={() => store.setSpecial(null)} className="min-h-11 border border-line px-4 text-sm">
          Special’s over
        </button>
      </div>
    </div>
  );
}
