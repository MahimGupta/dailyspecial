export type Section = "morning" | "lunch" | "small" | "drink";

export type Extra = { id: string; label: string; price: number };

export type Dish = {
  id: string;
  name: string;
  sentence: string;
  price: number;
  section: Section;
  photo: string;
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  spicy: boolean;
  popular: boolean;
  soldOut: boolean;
  ingredients: string[];
  allergens: string[];
  shared?: string;
  changes: Extra[];
  addons: Extra[];
  pairing?: string;
  pairingReason?: string;
  note?: string;
};

export const sections: { id: Section; label: string }[] = [
  { id: "morning", label: "This morning" },
  { id: "lunch", label: "Lunch" },
  { id: "small", label: "Small" },
  { id: "drink", label: "To drink" },
];

export const filters = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "glutenFree", label: "Gluten-free" },
  { id: "spicy", label: "Spicy" },
  { id: "under15", label: "Under $15" },
  { id: "popular", label: "Popular" },
] as const;

export type FilterId = (typeof filters)[number]["id"];

export const dishes: Dish[] = [
  {
    id: "chicken",
    name: "Pan chicken",
    sentence: "Chicken, browned in a pan, with a sharp green sauce and bread for the sauce.",
    price: 22,
    section: "lunch",
    photo: "/plates/chicken.webp",
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    spicy: false,
    popular: true,
    soldOut: false,
    ingredients: ["Chicken thigh", "Green sauce of herbs, chili seed, and lemon", "Torn bread"],
    allergens: ["Wheat"],
    changes: [{ id: "gf-bread", label: "Gluten-free bread", price: 2 }],
    addons: [{ id: "extra-bread", label: "Extra bread", price: 3 }],
    pairing: "bitter",
    pairingReason: "The bitter greens cut the sauce.",
    note: "The chicken ends when the pan ends.",
  },
  {
    id: "eggs",
    name: "Soft eggs",
    sentence: "Two eggs, set so the yolk still runs, on toast with chili oil.",
    price: 14,
    section: "morning",
    photo: "/plates/eggs.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: false,
    spicy: true,
    popular: true,
    soldOut: false,
    ingredients: ["Eggs", "Thick toast", "Chili oil", "Salt"],
    allergens: ["Egg", "Wheat"],
    changes: [
      { id: "no-chili", label: "No chili oil", price: 0 },
      { id: "gf-toast", label: "Gluten-free toast", price: 2 },
    ],
    addons: [{ id: "extra-egg", label: "An extra egg", price: 3 }],
    pairing: "coffee",
    pairingReason: "Black coffee against the yolk.",
  },
  {
    id: "oats",
    name: "Brown butter oats",
    sentence: "Oats cooked in water, finished with browned butter and thin pear.",
    price: 11,
    section: "morning",
    photo: "/plates/oats.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Oats", "Brown butter", "Pear"],
    allergens: ["Dairy"],
    changes: [{ id: "oil", label: "Olive oil instead of butter", price: 0 }],
    addons: [],
    pairing: "latte",
    pairingReason: "The latte is warm in the same way.",
  },
  {
    id: "pancake",
    name: "Lemon ricotta pancake",
    sentence: "One thick pancake, ricotta in the batter, lemon over the top.",
    price: 13,
    section: "morning",
    photo: "/plates/pancake.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: false,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Flour", "Ricotta", "Egg", "Lemon"],
    allergens: ["Wheat", "Dairy", "Egg"],
    changes: [],
    addons: [{ id: "more-lemon", label: "More lemon", price: 0 }],
  },
  {
    id: "greens",
    name: "Market greens",
    sentence: "The leaves that came in this morning, lemon, and shaved pecorino.",
    price: 16,
    section: "lunch",
    photo: "/plates/greens.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Mixed leaves", "Lemon", "Pecorino"],
    allergens: ["Dairy"],
    changes: [{ id: "no-cheese", label: "No cheese", price: 0 }],
    addons: [],
    pairing: "soda",
    pairingReason: "The soda is there if you do not want wine.",
  },
  {
    id: "soup",
    name: "Tomato soup",
    sentence: "Roasted tomatoes, a little cream, nothing else.",
    price: 12,
    section: "lunch",
    photo: "/plates/soup.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: true,
    ingredients: ["Tomato", "Cream", "Salt"],
    allergens: ["Dairy"],
    changes: [{ id: "no-cream", label: "No cream", price: 0 }],
    addons: [],
  },
  {
    id: "steak",
    name: "Steak sandwich",
    sentence: "Thin steak, the juices, and a roll that can stand up to them.",
    price: 18,
    section: "lunch",
    photo: "/plates/steak.webp",
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    spicy: false,
    popular: false,
    soldOut: true,
    ingredients: ["Steak", "Roll", "Salt"],
    allergens: ["Wheat"],
    changes: [],
    addons: [],
  },
  {
    id: "grain",
    name: "Turmeric grain bowl",
    sentence: "Rice stained with turmeric, greens, and an egg if you want it.",
    price: 15,
    section: "lunch",
    photo: "/plates/grain.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: true,
    soldOut: false,
    ingredients: ["Rice", "Turmeric", "Greens", "Egg"],
    allergens: ["Egg"],
    changes: [{ id: "no-egg", label: "No egg", price: 0 }],
    addons: [{ id: "extra-egg", label: "A second egg", price: 3 }],
    pairing: "bitter",
    pairingReason: "Greens on the side if the bowl is not enough leaf.",
  },
  {
    id: "mushrooms",
    name: "Mushrooms on toast",
    sentence: "Roasted mushrooms, thyme, and the same thick toast as the eggs.",
    price: 17,
    section: "lunch",
    photo: "/plates/mushrooms.webp",
    vegetarian: true,
    vegan: true,
    glutenFree: false,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Mushrooms", "Thyme", "Toast", "Olive oil"],
    allergens: ["Wheat"],
    changes: [{ id: "gf-toast", label: "Gluten-free toast", price: 2 }],
    addons: [],
  },
  {
    id: "trout",
    name: "Smoked trout",
    sentence: "Trout, cold, with dill and a wedge of lemon. No bread unless you ask.",
    price: 19,
    section: "lunch",
    photo: "/plates/trout.webp",
    vegetarian: false,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Smoked trout", "Dill", "Lemon"],
    allergens: ["Fish"],
    changes: [],
    addons: [],
  },
  {
    id: "bitter",
    name: "Bitter greens",
    sentence: "A small plate of the sharp leaves, dressed and nothing more.",
    price: 9,
    section: "small",
    photo: "/plates/bitter.webp",
    vegetarian: true,
    vegan: true,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Bitter greens", "Olive oil", "Lemon"],
    allergens: [],
    changes: [],
    addons: [],
  },
  {
    id: "olives",
    name: "Olives",
    sentence: "Green and black, marinated, with a strip of lemon peel.",
    price: 7,
    section: "small",
    photo: "/plates/olives.webp",
    vegetarian: true,
    vegan: true,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Olives", "Lemon peel", "Oil"],
    allergens: [],
    changes: [],
    addons: [],
  },
  {
    id: "bread",
    name: "Bread and butter",
    sentence: "The thick slice, and butter that is soft enough to spread.",
    price: 6,
    section: "small",
    photo: "/plates/bread.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: false,
    spicy: false,
    popular: false,
    soldOut: true,
    ingredients: ["Bread", "Butter"],
    allergens: ["Wheat", "Dairy"],
    changes: [],
    addons: [],
    note: "Out of the rye. What is left is the white loaf, and it is gone too.",
  },
  {
    id: "coffee",
    name: "Black coffee",
    sentence: "A short cup. Nothing in it.",
    price: 4,
    section: "drink",
    photo: "/plates/coffee.webp",
    vegetarian: true,
    vegan: true,
    glutenFree: true,
    spicy: false,
    popular: true,
    soldOut: false,
    ingredients: ["Coffee"],
    allergens: [],
    changes: [],
    addons: [],
  },
  {
    id: "latte",
    name: "Cardamom latte",
    sentence: "Milk, coffee, and cardamom ground this morning.",
    price: 6,
    section: "drink",
    photo: "/plates/latte.webp",
    vegetarian: true,
    vegan: false,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Espresso", "Milk", "Cardamom"],
    allergens: ["Dairy"],
    changes: [{ id: "oat", label: "Oat milk", price: 1 }],
    addons: [],
  },
  {
    id: "soda",
    name: "Lemon soda",
    sentence: "Cloudy lemon, cold, with a peel.",
    price: 5,
    section: "drink",
    photo: "/plates/soda.webp",
    vegetarian: true,
    vegan: true,
    glutenFree: true,
    spicy: false,
    popular: false,
    soldOut: false,
    ingredients: ["Lemon", "Soda water"],
    allergens: [],
    changes: [],
    addons: [],
  },
];

export const specialId = "chicken";

export function dishById(id: string) {
  return dishes.find((d) => d.id === id);
}

export function money(n: number) {
  return `$${n}`;
}

export function matches(dish: Dish, on: FilterId[]) {
  return on.every((f) => {
    if (f === "vegetarian") return dish.vegetarian;
    if (f === "glutenFree") return dish.glutenFree;
    if (f === "spicy") return dish.spicy;
    if (f === "under15") return dish.price < 15;
    return dish.popular;
  });
}

export function facts(dish: Dish) {
  const bits: string[] = [];
  if (dish.glutenFree) bits.push("Gluten-free");
  if (dish.spicy) bits.push("Hot");
  if (dish.vegetarian && !dish.vegan) bits.push("Vegetarian");
  if (dish.vegan) bits.push("Vegan");
  return bits.slice(0, 2);
}

export function draftSentence(dish: Dish) {
  if (dish.ingredients.length < 2) return dish.sentence;
  const rest = dish.ingredients.slice(1).map((item) => item.toLowerCase());
  return `${dish.ingredients[0]}, with ${rest.join(", ")}.`;
}

export function suggestPairing(dish: Dish, gone: (id: string) => boolean) {
  const open = dishes.filter((d) => d.id !== dish.id && !gone(d.id));
  const pick = open.find((d) => d.section === "drink") ?? open.find((d) => d.section === "small");
  if (!pick) return null;
  return { id: pick.id, reason: `${pick.name} is still being served.` };
}

export function linePrice(
  line: { dishId: string; changes: string[]; addons: string[] },
  priceOf: (id: string) => number,
) {
  const dish = dishById(line.dishId);
  if (!dish) return 0;
  const extra = [...line.changes, ...line.addons].reduce((sum, id) => {
    return sum + ([...dish.changes, ...dish.addons].find((item) => item.id === id)?.price ?? 0);
  }, 0);
  return priceOf(line.dishId) + extra;
}
