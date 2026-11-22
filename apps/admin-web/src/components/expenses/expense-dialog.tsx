"use client";

import { useRouter } from "next/navigation";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { createExpenseAction, deleteExpenseAction, updateExpenseAction } from "@/actions/expenses";
import { ActionDialog } from "@/components/action-dialog";
import { uploadExpenseReceipt } from "@/lib/expense-receipt";
import type { Expense } from "@/types/expenses";
import { ExpenseFields } from "./expense-fields";

export function ExpenseDialog({ expense }: { expense?: Expense }) {
  const router = useRouter();

  async function save(form: FormData): Promise<ActionResult<unknown>> {
    const receipt = form.get("receipt");
    form.delete("receipt");
    const res = expense ? await updateExpenseAction(expense.id, form) : await createExpenseAction(form);
    if (!res.ok || !(receipt instanceof File) || receipt.size === 0) return res;
    const upload = await uploadExpenseReceipt(res.data.id, receipt);
    router.refresh();
    if (!upload.ok) window.alert(`El gasto se guardó, pero el comprobante no se subió: ${upload.message} Puedes subirlo desde "Editar".`);
    return res;
  }

  return (
    <ActionDialog
      trigger={expense ? "Editar" : "Registrar gasto"}
      title={expense ? "Editar gasto" : "Registrar gasto"}
      description="Servidor, IA, dominio, correo… Se resta de los ingresos del periodo para calcular la ganancia."
      confirm={expense ? "Guardar" : "Registrar"}
      requireReason={false}
      action={save}
    >
      <ExpenseFields expense={expense} />
    </ActionDialog>
  );
}

export function DeleteExpenseDialog({ expense }: { expense: Expense }) {
  return (
    <ActionDialog
      trigger="Borrar"
      title="Borrar gasto"
      description={`Se borrará "${expense.concept}" y su comprobante. Queda registrado en la auditoría.`}
      confirm="Borrar"
      danger
      requireReason={false}
      action={deleteExpenseAction.bind(null, expense.id)}
    />
  );
}
