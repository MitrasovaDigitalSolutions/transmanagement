export interface CardAccentStyle {
  topBorder: string;
  leftBorder: string;
  iconBg: string;
}

const CARD_ACCENTS: readonly CardAccentStyle[] = [
  {
    topBorder: "border-blue-500/35 border-t-4 border-t-blue-500 hover:border-blue-500/65",
    leftBorder: "border-blue-500/35 border-l-4 border-l-blue-500",
    iconBg: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  },
  {
    topBorder: "border-emerald-500/35 border-t-4 border-t-emerald-500 hover:border-emerald-500/65",
    leftBorder: "border-emerald-500/35 border-l-4 border-l-emerald-500",
    iconBg: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
  {
    topBorder: "border-amber-500/35 border-t-4 border-t-amber-500 hover:border-amber-500/65",
    leftBorder: "border-amber-500/35 border-l-4 border-l-amber-500",
    iconBg: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  },
  {
    topBorder: "border-violet-500/35 border-t-4 border-t-violet-500 hover:border-violet-500/65",
    leftBorder: "border-violet-500/35 border-l-4 border-l-violet-500",
    iconBg: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  {
    topBorder: "border-cyan-500/35 border-t-4 border-t-cyan-500 hover:border-cyan-500/65",
    leftBorder: "border-cyan-500/35 border-l-4 border-l-cyan-500",
    iconBg: "bg-cyan-500/12 text-cyan-600 dark:text-cyan-400",
  },
  {
    topBorder: "border-rose-500/35 border-t-4 border-t-rose-500 hover:border-rose-500/65",
    leftBorder: "border-rose-500/35 border-l-4 border-l-rose-500",
    iconBg: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  },
  {
    topBorder: "border-indigo-500/35 border-t-4 border-t-indigo-500 hover:border-indigo-500/65",
    leftBorder: "border-indigo-500/35 border-l-4 border-l-indigo-500",
    iconBg: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
  },
  {
    topBorder: "border-teal-500/35 border-t-4 border-t-teal-500 hover:border-teal-500/65",
    leftBorder: "border-teal-500/35 border-l-4 border-l-teal-500",
    iconBg: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
  },
];

export function getCardAccent(index: number): CardAccentStyle {
  const normalized = ((index % CARD_ACCENTS.length) + CARD_ACCENTS.length) % CARD_ACCENTS.length;
  return CARD_ACCENTS[normalized];
}
