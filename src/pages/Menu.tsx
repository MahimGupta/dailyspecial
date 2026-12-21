import { useMemo } from "react";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LayoutGroup, motion } from "motion/react";
import { Pass } from "../components/Pass";
import { facts, filters, matches, money, sections, type FilterId } from "../data";
import { useEase } from "../ease";
import { spring } from "../motion";
import { useBoard, useStore } from "../store";

const known = new Set<string>(filters.map((f) => f.id));

export function Menu() {
  const store = useStore();
  const board = useBoard();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const on = useMemo(() => (params.get("f") ?? "").split(",").filter((id): id is FilterId => known.has(id)), [params]);
  const focus = params.get("focus");
  const matching = board.filter((d) => matches(d, on));
  const available = matching.filter((d) => !d.soldOut);
  const featured =
    available.find((d) => d.id === focus) ??
    available.find((d) => d.id === store.special) ??
    available.find((d) => d.popular) ??
    available[0];
  const greens = board.find((d) => d.id === "greens");
  const openId = location.pathname.startsWith("/dish/") ? location.pathname.split("/")[2] : null;
  const lines = matching.filter((d) => d.id !== (openId ?? featured?.id));

  function writeFilters(next: FilterId[], how: "push" | "replace") {
    const p = new URLSearchParams(params);
    if (next.length) p.set("f", next.join(","));
    else p.delete("f");
    setParams(p, { replace: how === "replace", state: { nav: "filter" } });
  }

  function toggle(id: FilterId) {
    const next = on.includes(id) ? on.filter((x) => x !== id) : [...on, id];
    writeFilters(next, "push");
  }

  function clearLast() {
    if (!on.length) return;
    if ((location.state as { nav?: string } | null)?.nav === "filter") navigate(-1);
    else writeFilters(on.slice(0, -1), "replace");
  }

  function choose(id: string) {
    const p = new URLSearchParams(params);
    p.set("focus", id);
    p.delete("line");
    if (location.pathname !== "/") {
      navigate({ pathname: "/", search: p.toString() });
      return;
    }
    setParams(p, { replace: true });
  }

  function restoreSpecial() {
    const p = new URLSearchParams(params);
    p.delete("focus");
    setParams(p, { replace: true });
  }

  const keep = params.toString();

  return (
    <div className="board lg:grid lg:h-[calc(100dvh-9rem)] lg:grid-cols-[1.12fr_0.88fr] lg:gap-3">
      <div className="min-h-0 lg:h-full lg:overflow-y-auto">
        {location.pathname.startsWith("/dish/") ? (
          <Outlet />
        ) : featured ? (
          <Plate
            dishId={featured.id}
            special={featured.id === store.special}
            search={keep}
            onRestore={available.some((d) => d.id === store.special) && featured.id !== store.special ? restoreSpecial : undefined}
          />
        ) : (
          <p className="px-5 py-16 text-sm leading-relaxed">
            {on.includes("glutenFree") && on.includes("under15")
              ? `Nothing gluten-free under $15 right now. The greens are ${money(greens?.price ?? 16)}.`
              : "Nothing on the board matches."}
          </p>
        )}
      </div>
      <div className="sheet min-h-0 lg:overflow-y-auto">
        <div className="sticky top-12 z-10 flex gap-2 overflow-x-auto bg-bone px-4 py-3 pb-4 lg:top-0">
          {filters.map((f) => (
            <button key={f.id} type="button" onClick={() => toggle(f.id)} className={`chip shrink-0 px-3 py-2 text-sm ${on.includes(f.id) ? "is-on" : ""}`}>
              {f.label}
            </button>
          ))}
          {on.length > 0 && (
            <button type="button" onClick={clearLast} className="shrink-0 px-3 py-2 text-sm text-chili">
              Clear
            </button>
          )}
        </div>
        {store.role === "nia" && <Pass />}
        <LayoutGroup>
          {sections.map((section) => {
            const rows = lines.filter((d) => d.section === section.id);
            if (!rows.length) return null;
            return (
              <section key={section.id} className="px-5">
                <h2 className="pt-6 text-[11px] uppercase tracking-[0.18em] text-mist">{section.label}</h2>
                <ul>
                  {rows.map((dish) => (
                    <Line key={dish.id} id={dish.id} onChoose={() => choose(dish.id)} search={keep} />
                  ))}
                </ul>
              </section>
            );
          })}
        </LayoutGroup>
        <div className="h-28" />
      </div>
    </div>
  );
}

function Plate({ dishId, special, search, onRestore }: { dishId: string; special: boolean; search: string; onRestore?: () => void }) {
  const board = useBoard();
  const store = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const dish = board.find((d) => d.id === dishId)!;
  const price = useEase(dish.price);
  const bits = facts(dish);

  function add() {
    const result = store.add(dish.id);
    if (result === "no") return;
    const next = new URLSearchParams(location.search);
    const already = next.get("slip") === "half" || next.get("slip") === "full";
    if (next.get("slip") !== "full") next.set("slip", "half");
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: already, state: { nav: "slip" } });
  }
  const href = new URLSearchParams(search);
  href.set("focus", dish.id);
  return (
    <motion.article layout className="sheet" transition={spring}>
      <div className="h-1 bg-chili" />
      <Link to={{ pathname: `/dish/${dish.id}`, search: href.toString() }} className="relative block h-[42vh] sm:h-[50vh] lg:h-[calc(100dvh-12.5rem)]">
        <motion.img layoutId={`plate-${dish.id}`} src={dish.photo} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/45 to-transparent p-5 text-bone">
          <p className="text-[11px] uppercase tracking-[0.18em]">{special ? "Today’s special" : bits.join(" · ") || "On the board"}</p>
          <p className="dish mt-2 text-4xl leading-none sm:text-5xl lg:text-6xl">{dish.name}</p>
          <p className="num mt-3 text-lg">{money(price)}</p>
        </div>
      </Link>
      <div className="flex items-end justify-between gap-4 px-5 py-4">
        <div>
          <p className="max-w-md leading-snug">{dish.sentence}</p>
          {dish.note && <p className="mt-2 text-sm text-mist">{dish.note}</p>}
          {onRestore && (
            <button type="button" onClick={onRestore} className="mt-3 text-sm text-chili">
              Back to today’s special
            </button>
          )}
        </div>
        {store.role === "nia" ? (
          <div className="text-right">
            <input
              aria-label={`${dish.name} price`}
              type="number"
              min={0}
              value={dish.price}
              onChange={(e) => store.setPrice(dish.id, Number(e.target.value) || 0)}
              className="num w-16 border border-line bg-bone px-2 py-1 text-right"
            />
            <button type="button" onClick={() => store.setGone(dish.id, true)} className="mt-2 block text-sm text-chili">
              Gone
            </button>
          </div>
        ) : (
          !store.shut && (
            <button type="button" onClick={add} className="min-h-11 shrink-0 border-2 border-ink bg-chili px-4 text-sm text-bone shadow-[4px_4px_0_#141414]">
              Add
            </button>
          )
        )}
      </div>
    </motion.article>
  );
}

function Line({ id, onChoose, search }: { id: string; onChoose: () => void; search: string }) {
  const board = useBoard();
  const store = useStore();
  const dish = board.find((d) => d.id === id)!;
  const price = useEase(dish.price);
  const nia = store.role === "nia";
  return (
    <motion.li layout transition={spring} className={`flex items-baseline justify-between gap-4 border-b border-line py-3 ${dish.soldOut ? "opacity-50" : ""}`}>
      {dish.soldOut ? (
        <Link to={{ pathname: `/dish/${dish.id}`, search }} className="min-w-0">
          <span className="dish block text-2xl leading-none">{dish.name}</span>
          <span className="mt-1 block text-sm text-mist">Gone for today</span>
        </Link>
      ) : (
        <button type="button" onClick={onChoose} className="min-w-0 text-left">
          <span className="dish block text-2xl leading-none">{dish.name}</span>
          {facts(dish).length > 0 && <span className="mt-1 block text-sm text-mist">{facts(dish).join(" · ")}</span>}
        </button>
      )}
      <div className="text-right">
        {nia ? (
          <>
            <input
              aria-label={`${dish.name} price`}
              type="number"
              min={0}
              value={dish.price}
              onChange={(e) => store.setPrice(dish.id, Number(e.target.value) || 0)}
              className="num w-16 border border-line bg-bone px-2 py-1 text-right"
            />
            <button type="button" onClick={() => store.setGone(dish.id, !dish.soldOut)} className="mt-1 block w-full text-sm text-chili">
              {dish.soldOut ? "Back" : "Gone"}
            </button>
          </>
        ) : (
          <span className="num">{money(price)}</span>
        )}
      </div>
    </motion.li>
  );
}
