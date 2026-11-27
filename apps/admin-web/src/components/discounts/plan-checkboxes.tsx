import type { AdminPlan } from "@/types/plans";

interface Props {
  plans: AdminPlan[];
  legend: string;
  help: string;
  includeTrial?: boolean;
  selected?: string[];
}

export function PlanCheckboxes({ plans, legend, help, includeTrial = false, selected = [] }: Props) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {plans
          .filter((p) => includeTrial || !p.isTrial)
          .map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="planIds" value={p.id} defaultChecked={selected.includes(p.id)} className="size-4 accent-primary" />
              {p.name}
            </label>
          ))}
      </div>
      <p className="text-xs text-muted-foreground">{help}</p>
    </fieldset>
  );
}
