import { useMemo, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { motion } from "motion/react";
import { dishById, dishes, facts, filters, matches, money, sections, specialId, type FilterId } from "../data";
import { spring } from "../motion";
import { useStore } from "../store";

export function Menu() {
  const [on, setOn] = useState<FilterId[]>([]);
  const special = dishById(specialId);
  const showSpecial = Boolean(special && matches(special, on));
  const visible = useMemo(() => dishes.filter((d) => d.id !== specialId && matches(d, on)), [on]);

  function toggle(id: FilterId) {
    setOn((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  const list = (
    <div className="min-h-0 lg:h-dvh lg:overflow-y-auto">
      <FilterBar on={on} toggle={toggle} clear={() => setOn([])} />
      {visible.length === 0 ? (
        <p className="px-5 py-8 text-sm leading-relaxed">
          {on.includes("glutenFree") && on.includes("under15")
            ? "Nothing gluten-free under $15 right now. The greens are $16."
            : "Nothing on the board matches. Clear a filter."}
        </p>
      ) : (
        sections.map((section) => {
          const rows = visible.filter((d) => d.section === section.id);
          if (!rows.length) return null;
          return (
            <section key={section.id} className="px-5">
              <h2 className="pt-6 text-[11px] uppercase tracking-[0.18em] text-mist">{section.label}</h2>
              <ul>
                {rows.map((dish) => (
                  <Row key={dish.id} id={dish.id} />
                ))}
              </ul>
            </section>
          );
        })
      )}
      <div className="h-24" />
    </div>
  );

  return (
    <div className={showSpecial ? "lg:grid lg:h-dvh lg:grid-cols-[1.05fr_0.95fr]" : ""}>
      {showSpecial && special && (
        <motion.div className="lg:h-dvh" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <div className="h-1 bg-chili" />
          <div className="relative h-[68vh] lg:h-[calc(100dvh-7.5rem)]">
            <img src={special.photo} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/50 to-transparent p-5 text-bone">
              <p className="text-[11px] uppercase tracking-[0.18em]">Today’s special</p>
              <Link to={`/dish/${special.id}`} className="dish mt-2 block text-5xl leading-none lg:text-6xl">
                {special.name}
              </Link>
              <p className="num mt-3 text-lg">{money(special.price)}</p>
            </div>
          </div>
          <div className="bg-bone px-5 py-4">
            <p className="max-w-md text-base leading-snug">{special.sentence}</p>
            {special.note && <p className="mt-2 text-sm text-mist">{special.note}</p>}
          </div>
        </motion.div>
      )}
      {list}
      <Outlet />
    </div>
  );
}

function FilterBar({ on, toggle, clear }: { on: FilterId[]; toggle: (id: FilterId) => void; clear: () => void }) {
  return (
    <div className="sticky top-0 z-10 flex gap-2 overflow-x-auto border-b border-line bg-bone px-5 py-3">
      {filters.map((f) => {
        const active = on.includes(f.id);
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => toggle(f.id)}
            className={`shrink-0 px-3 py-2 text-sm ${active ? "bg-ink text-bone" : "text-ink"}`}
          >
            {f.label}
          </button>
        );
      })}
      {on.length > 0 && (
        <button type="button" onClick={clear} className="shrink-0 px-3 py-2 text-sm text-chili">
          Clear
        </button>
      )}
    </div>
  );
}

function Row({ id }: { id: string }) {
  const dish = dishById(id)!;
  const add = useStore().add;
  const bits = facts(dish);
  return (
    <li className={`grid grid-cols-[88px_1fr_auto] items-center gap-3 border-b border-line py-3 ${dish.soldOut ? "opacity-60" : ""}`}>
      <Link to={`/dish/${dish.id}`} className="block overflow-hidden">
        <motion.img layoutId={`plate-${dish.id}`} src={dish.photo} alt="" className="h-[88px] w-[88px] object-cover" />
      </Link>
      <Link to={`/dish/${dish.id}`} className="min-w-0">
        <p className="dish text-2xl leading-none">{dish.name}</p>
        <p className="mt-1 text-sm text-mist">{dish.soldOut ? "Gone for today" : bits.join(" · ")}</p>
      </Link>
      <div className="text-right">
        <p className="num">{money(dish.price)}</p>
        {!dish.soldOut && (
          <button type="button" onClick={() => add(dish.id)} className="mt-2 text-sm text-chili">
            Add
          </button>
        )}
      </div>
    </li>
  );
}
