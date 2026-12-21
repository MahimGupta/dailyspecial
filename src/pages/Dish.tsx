import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { money } from "../data";
import { closedLine } from "../skin";
import { useEase } from "../ease";
import { useBoard, useStore } from "../store";

export function Dish() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const board = useBoard();
  const dish = board.find((d) => d.id === id);
  const add = useStore().add;
  const shut = useStore().shut;
  const price = useEase(dish?.price ?? 0);
  const [changes, setChanges] = useState<string[]>([]);
  const [addons, setAddons] = useState<string[]>([]);
  const [asked, setAsked] = useState(false);

  if (!dish) {
    return (
      <div className="fixed inset-0 z-20 bg-bone p-6">
        <p>That dish is not on the board.</p>
        <Link to="/" className="mt-4 inline-block text-chili">
          Back to the menu
        </Link>
      </div>
    );
  }

  const pair = dish.pairing ? board.find((d) => d.id === dish.pairing) : undefined;
  const extra =
    dish.changes.filter((c) => changes.includes(c.id)).reduce((n, c) => n + c.price, 0) +
    dish.addons.filter((c) => addons.includes(c.id)).reduce((n, c) => n + c.price, 0);

  function toggle(list: string[], id: string, set: (next: string[]) => void) {
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto bg-bone">
      <motion.img layoutId={`plate-${dish.id}`} src={dish.photo} alt="" className="h-72 w-full object-cover lg:h-80" />
      <button type="button" onClick={() => navigate("/")} className="absolute left-4 top-4 bg-bone px-3 py-2 text-sm">
        Menu
      </button>
      <div className="px-5 py-6 pb-28">
        <h1 className="dish text-5xl leading-none">{dish.name}</h1>
        <p className="num mt-3 text-lg">{money(price + extra)}</p>
        <p className="mt-4 max-w-md text-lg leading-snug">{dish.sentence}</p>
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
        {dish.shared && <p className="mt-1 text-sm text-mist">{dish.shared}</p>}
        <button type="button" onClick={() => setAsked((v) => !v)} className="mt-4 text-sm text-chili">
          What should I avoid?
        </button>
        {asked && (
          <p className="mt-2 max-w-md text-sm leading-relaxed">
            {dish.allergens.length
              ? `Contains ${dish.allergens.join(", ").toLowerCase()}. ${dish.shared ?? ""}`.trim()
              : "Nothing on the list Nia wrote. If you are unsure, ask the kitchen."}
          </p>
        )}
        {!dish.soldOut && dish.changes.length > 0 && (
          <>
            <h2 className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">The kitchen will</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {dish.changes.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(changes, c.id, setChanges)}
                  className={`px-3 py-2 text-sm ${changes.includes(c.id) ? "bg-ink text-bone" : "border border-line"}`}
                >
                  {c.label}
                  {c.price ? ` · ${money(c.price)}` : ""}
                </button>
              ))}
            </div>
          </>
        )}
        {!dish.soldOut && dish.addons.length > 0 && (
          <>
            <h2 className="mt-8 text-[11px] uppercase tracking-[0.18em] text-mist">Add</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {dish.addons.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(addons, c.id, setAddons)}
                  className={`px-3 py-2 text-sm ${addons.includes(c.id) ? "bg-ink text-bone" : "border border-line"}`}
                >
                  {c.label} · {money(c.price)}
                </button>
              ))}
            </div>
          </>
        )}
        {pair && !pair.soldOut && (
          <Link to={`/dish/${pair.id}`} className="mt-8 block border-t border-line pt-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-mist">With it</p>
            <p className="dish mt-2 text-3xl leading-none">{pair.name}</p>
            <p className="mt-2 text-sm text-mist">{dish.pairingReason}</p>
          </Link>
        )}
        {!dish.soldOut && !shut && (
          <button type="button" onClick={() => add(dish.id, changes, addons)} className="mt-8 min-h-12 bg-chili px-5 text-bone">
            Add to the check · {money(price + extra)}
          </button>
        )}
        {!dish.soldOut && shut && <p className="mt-8 text-sm">{closedLine()}</p>}
      </div>
    </div>
  );
}
