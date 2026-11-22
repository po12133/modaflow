"use client";

import { useRouter } from "next/navigation";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { closeExpenseReminderAction, createExpenseAction, deleteExpenseAction, updateExpenseAction } from "@/actions/expenses";
import { ActionDialog } from "@/components/action-dialog";
import { dayAfter } from "@/lib/expense-dates";
import { uploadExpenseReceipt } from "@/lib/expense-receipt";
import type { Expense } from "@/types/expenses";
import { ExpenseFields } from "./expense-fields";

function renewalDraft(e: Expense): Partial<Expense> {
  const { concept, category, provider, amount, currency, exchangeRate, billing, note } = e;
  return { concept, category, provider, amount, currency, exchangeRate, billing, note, serviceFrom: billing === "PREPAID" && e.dueOn ? dayAfter(e.dueOn) : null, dueOn: null };
}

export function ExpenseDialog({ expense, renews }: { expense?: Expense; renews?: Expense }) {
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
      trigger={expense ? "Editar" : renews ? "Registrar renovación" : "Registrar gasto"}
      title={expense ? "Editar gasto" : renews ? `Renovar: ${renews.concept}` : "Registrar gasto"}
      description={renews ? "Registra el nuevo pago con sus nuevas fechas. El recordatorio del pago anterior se cierra." : "Servidor, IA, dominio, correo… Se resta de los ingresos del periodo para calcular la ganancia."}
      confirm={expense ? "Guardar" : "Registrar"}
      requireReason={false}
      action={save}
    >
      {renews && <input type="hidden" name="renewsId" value={renews.id} />}
      <ExpenseFields expense={expense ?? (renews && renewalDraft(renews))} editing={Boolean(expense)} />
    </ActionDialog>
  );
}

export function CloseReminderDialog({ expense }: { expense: Expense }) {
  return (
    <ActionDialog
      trigger="Ya no se renueva"
      title="Quitar recordatorio"
      description={`Dejaremos de avisarte sobre "${expense.concept}". Úsalo si cancelaste el servicio o ya lo pagaste sin registrarlo aquí.`}
      confirm="Quitar recordatorio"
      requireReason={false}
      action={closeExpenseReminderAction.bind(null, expense.id)}
    />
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
