import { dialogField } from "@/components/action-dialog";
import type { AdminPlan } from "@/types/admin";

function Num({ name, label, value, step }: { name: string; label: string; value: number; step?: string }) {
  return (
    <label className="grid gap-1 text-xs font-semibold">
      {label}
      <input name={name} type="number" min={0} step={step ?? "1"} defaultValue={value} required className={dialogField} />
    </label>
  );
}

function Check({ name, label, value }: { name: string; label: string; value: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={value} className="size-5 accent-primary" />
      {label}
    </label>
  );
}

export function PlanFields({ plan }: { plan: AdminPlan }) {
  return (
    <>
      <label className="grid gap-1 text-xs font-semibold">
        Nombre
        <input name="name" defaultValue={plan.name} required className={dialogField} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Descripción
        <input name="tagline" defaultValue={plan.tagline} required className={dialogField} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Num name="price" label="Precio (Bs)" value={plan.priceCents / 100} step="0.01" />
        <Num name="sortOrder" label="Orden" value={plan.sortOrder} />
        <Num name="maxProducts" label="Productos" value={plan.maxProducts} />
        <Num name="aiAnalysesLimit" label="Escaneos con IA" value={plan.aiAnalysesLimit} />
      </div>
      <label className="grid gap-1 text-xs font-semibold">
        Catálogo online
        <select name="onlineCatalog" defaultValue={plan.onlineCatalog} className={dialogField}>
          <option value="NONE">No incluido</option>
          <option value="TEMPORARY">Solo durante la prueba</option>
          <option value="FULL">Incluido</option>
        </select>
      </label>
      <Check name="inventoryAndSales" label="Inventario y ventas" value={plan.inventoryAndSales} />
      <Check name="advancedReports" label="Reportes avanzados" value={plan.advancedReports} />
      <Check
        name="catalogAnalytics"
        label={plan.isTrial ? "Analítica del catálogo (solo durante la prueba)" : "Analítica del catálogo"}
        value={plan.catalogAnalytics}
      />
      <Check name="isActive" label="Disponible para contratar" value={plan.isActive} />
      <Check name="isRecommended" label="Recomendado" value={plan.isRecommended} />
      <div className="grid gap-1 rounded-xl bg-muted/60 p-3 text-xs">
        <b>Puntos destacados</b>
        <p className="text-muted-foreground">Se generan solos a partir de esta configuración. Así se ven ahora:</p>
        <ul className="list-inside list-disc">
          {plan.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
