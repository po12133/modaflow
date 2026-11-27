import { INTEGRATION_SECTIONS } from "@/config/integrations";
import type { FieldDef, FieldOption, IntegrationSection, PlainFieldState, SectionState } from "@/types/integrations";

const asText = (v: PlainFieldState["value"]) => (v === null ? "" : String(v));

export function initialChoice(def: FieldDef, state: PlainFieldState, options: FieldOption[]): string {
  const current = asText(state.value);
  if (!def.required) return current;
  return [current, asText(state.envValue)].find((v) => options.some((o) => o.value === v)) ?? options[0]?.value ?? "";
}

export function dependencyChoices(section: IntegrationSection, state: SectionState): Record<string, string> {
  const def = INTEGRATION_SECTIONS[section];
  const watched = new Set([
    ...def.fields.flatMap((f) => (f.dependsOn ? [f.dependsOn] : [])),
    ...def.secrets.flatMap((s) => (s.showWhen ? [s.showWhen.field] : [])),
  ]);
  return Object.fromEntries(
    def.fields.filter((f) => watched.has(f.name)).map((f) => [f.name, initialChoice(f, state.fields[f.name]!, state.fields[f.name]!.options ?? [])]),
  );
}

export function integrationBody(section: IntegrationSection, form: FormData): Record<string, unknown> {
  const def = INTEGRATION_SECTIONS[section];
  const body: Record<string, unknown> = { currentPassword: String(form.get("currentPassword") ?? "") };
  for (const field of def.fields) {
    const raw = String(form.get(field.name) ?? "").trim();
    if (field.kind === "boolean") body[field.name] = raw === "" ? null : raw === "true";
    else if (field.kind === "number") body[field.name] = raw === "" ? null : Number(raw);
    else body[field.name] = raw === "" ? null : raw;
  }
  for (const secret of def.secrets) {
    const raw = String(form.get(secret.name) ?? "");
    if (form.get(`clear:${secret.name}`) === "on") body[secret.name] = null;
    else if (raw.trim() !== "") body[secret.name] = raw.trim();
  }
  return body;
}
