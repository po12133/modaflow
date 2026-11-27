"use client";

import { useRouter } from "next/navigation";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { closeExpenseReminderAction, createExpenseAction, deleteExpenseAction, payExpenseAction, updateExpenseAction } from "@/actions/expenses";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import { nextPeriod } from "@/lib/expense-dates";
import { todayInLaPaz, uploadExpenseReceipt } from "@/lib/expense-receipt";
import type { Expense } from "@/types/expenses";
import { ExpenseFields } from "./expense-fields";
import { ExpenseMoneyFields, ReceiptField } from "./expense-money-fields";

function renewalDraft(e: Expense): Partial<Expense> {
  const { concept, category, provider, amount, currency, exchangeRate, billing, note, repeatMonths, remindDays } = e;
  const next = e.serviceFrom && e.serviceTo ? nextPeriod(e.serviceFrom, e.serviceTo, repeatMonths) : null;
  return {
    concept,
    category,
    provider,
    amount,
    currency,
    exchangeRate,
    billing,
    note,
    repeatMonths,
    remindDays,
    serviceFrom: next?.from ?? null,
    serviceTo: next?.to ?? null,
  };
}

function useSaveWithReceipt() {
  const router = useRouter();
  return async function save<T>(form: FormData, run: (form: FormData) => Promise<ActionResult<T>>, idOf: (data: T) => string): Promise<ActionResult<T>> {
    const receipt = form.get("receipt");
    form.delete("receipt");
    const res = await run(form);
    if (!res.ok || !(receipt instanceof File) || receipt.size === 0) return res;
    const upload = await uploadExpenseReceipt(idOf(res.data), receipt);
    router.refresh();
    if (!upload.ok) window.alert(`El gasto se guardó, pero el comprobante no se subió: ${upload.message} Puedes subirlo desde "Editar".`);
    return res;
  };
}

export function ExpenseDialog({ expense, renews }: { expense?: Expense; renews?: Expense }) {
  const save = useSaveWithReceipt();
  const run = (form: FormData) => (expense ? updateExpenseAction(expense.id, form) : createExpenseAction(form));
  return (
    <ActionDialog
      trigger={expense ? "Editar" : renews ? "Registrar renovación" : "Registrar gasto"}
      title={expense ? "Editar gasto" : renews ? `Renovar: ${renews.concept}` : "Registrar gasto"}
      description={
        renews
          ? "Registra el nuevo pago con su nuevo periodo. El recordatorio del pago anterior se cierra."
          : "Servidor, IA, dominio, diseño… Los pagados se restan de los ingresos del periodo para calcular la ganancia."
      }
      confirm={expense ? "Guardar" : "Registrar"}
      requireReason={false}
      action={(form) => save(form, run, (e) => e.id)}
    >
      {renews && <input type="hidden" name="renewsId" value={renews.id} />}
      <ExpenseFields expense={expense ?? (renews && renewalDraft(renews))} editing={Boolean(expense)} />
    </ActionDialog>
  );
}

export function PayBillDialog({ expense }: { expense: Expense }) {
  const save = useSaveWithReceipt();
  return (
    <ActionDialog
      trigger="Marcar pagado"
      title={`Pagar: ${expense.concept}`}
      description={`Periodo ${expense.serviceFrom} → ${expense.serviceTo}. Registra lo que pagaste de verdad.${expense.repeatMonths ? " La siguiente factura quedará pendiente automáticamente." : ""}`}
      confirm="Marcar pagado"
      requireReason={false}
      action={(form) =>
        save(
          form,
          (f) => payExpenseAction(expense.id, f),
          (r) => r.expense.id,
        )
      }
    >
      <div className="grid gap-3">
        <label className="grid gap-1 text-xs font-semibold">
          Fecha de pago
          <input name="spentOn" type="date" required defaultValue={todayInLaPaz()} className={dialogField} />
        </label>
        <ExpenseMoneyFields amount={expense.estimatedAmount ?? undefined} currency={expense.currency} />
        <label className="grid gap-1 text-xs font-semibold">
          Nota (opcional)
          <textarea name="note" rows={2} maxLength={500} defaultValue={expense.note ?? ""} className={`${dialogField} h-auto py-2`} />
        </label>
        <ReceiptField replacing={false} />
      </div>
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
      description={`Se borrará "${expense.concept}"${expense.hasReceipt ? " y su comprobante" : ""}. Queda registrado en la auditoría.`}
      confirm="Borrar"
      danger
      requireReason={false}
      action={deleteExpenseAction.bind(null, expense.id)}
    />
  );
}
