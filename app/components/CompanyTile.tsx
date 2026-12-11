const TILES = [
  "bg-tile-mint text-brand",
  "bg-tile-peach text-[#8f4a0d]",
  "bg-tile-lilac text-[#4b47b8]",
  "bg-tile-sky text-[#2f5ea8]",
];

const SIZES = {
  xs: "size-6 rounded-full text-[11px]",
  sm: "size-8 rounded-[9px] text-[13px]",
  md: "size-11 rounded-[12px] text-[16px]",
  lg: "size-14 rounded-[14px] text-[20px]",
};

/** Colour is picked from the name so one company keeps one colour everywhere. */
export default function CompanyTile({
  name,
  size = "md",
}: {
  name: string;
  size?: keyof typeof SIZES;
}) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  const tint = TILES[hash % TILES.length];
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-bold ${SIZES[size]} ${tint}`}
    >
      {initial}
    </span>
  );
}
