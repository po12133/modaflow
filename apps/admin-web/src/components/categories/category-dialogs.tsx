import { createCategoryAction, updateCategoryAction } from "@/actions/categories";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import type { AdminCategory } from "@/types/categories";

function Fields({ name, sortOrder }: { name?: string; sortOrder?: number }) {
  return (
    <div className="grid grid-cols-[1fr_6rem] gap-2">
      <label className="grid gap-1 text-xs font-semibold">
        Nombre
        <input name="name" defaultValue={name} required minLength={2} maxLength={60} className={dialogField} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Orden
        <input name="sortOrder" type="number" min={0} max={9999} defaultValue={sortOrder ?? 100} required className={dialogField} />
      </label>
    </div>
  );
}

export function CreateCategoryDialog() {
  return (
    <ActionDialog
      trigger="Nueva categoría"
      title="Nueva categoría"
      description="Aparecerá de inmediato en todas las tiendas y la IA podrá elegirla. No se permiten nombres repetidos (sin importar mayúsculas ni tildes)."
      confirm="Crear"
      requireReason={false}
      action={createCategoryAction}
    >
      <Fields />
    </ActionDialog>
  );
}

export function EditCategoryDialog({ category }: { category: AdminCategory }) {
  return (
    <ActionDialog
      trigger="Editar"
      title={`Editar ${category.name}`}
      description="El nombre nuevo se ve en todas las tiendas. Desactivarla la quita de las listas, pero las prendas que ya la usan la conservan."
      confirm="Guardar"
      requireReason={false}
      action={updateCategoryAction.bind(null, category.id)}
    >
      <Fields name={category.name} sortOrder={category.sortOrder} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={category.isActive} className="size-5 accent-[#6c4cf5]" />
        Activa (las tiendas pueden elegirla)
      </label>
    </ActionDialog>
  );
}
