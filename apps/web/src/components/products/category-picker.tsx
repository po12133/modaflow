import type { Category } from "@/types";

type Option = Pick<Category, "id" | "name">;

interface Props {
  categories: Option[];
  current: Option | null;
  value: string;
  onChange: (id: string) => void;
}

export function CategoryPicker({ categories, current, value, onChange }: Props) {
  const options = current && !categories.some((c) => c.id === current.id) ? [...categories, current] : categories;
  return (
    <select
      id="category"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base md:text-sm"
    >
      <option value="">Sin categoría</option>
      {options.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
