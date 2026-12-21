export type SkinId = "marigold" | "kiln";

export const skins = {
  marigold: { id: "marigold" as const, name: "Marigold", chili: "#9a3412" },
  kiln: { id: "kiln" as const, name: "Kiln", chili: "#1f4a3a" },
};

export function kitchenOpen(now = new Date()) {
  const hour = now.getHours();
  return hour >= 8 && hour < 21;
}

export function closedLine(now = new Date()) {
  return now.getHours() >= 21 ? "The kitchen stopped at 9. We start at 8." : "We start at 8.";
}
