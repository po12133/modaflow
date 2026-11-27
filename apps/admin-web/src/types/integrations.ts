export type IntegrationSection = "storage" | "ai" | "email" | "push";
export type FieldSource = "panel" | "env" | "default" | "none";
type Plain = string | number | boolean | null;

export interface FieldOption {
  value: string;
  label: string;
}

export interface PlainFieldState {
  value: Plain;
  envValue: Plain;
  source: FieldSource;
  defaultValue?: string;
  options?: FieldOption[];
  optionGroups?: Record<string, FieldOption[]>;
}

export interface SecretFieldState {
  configured: boolean;
  source: FieldSource;
  hint: string | null;
  unreadable: boolean;
}

export interface SectionState {
  active: boolean;
  fields: Record<string, PlainFieldState>;
  secrets: Record<string, SecretFieldState>;
}

export interface IntegrationsView {
  encryptionReady: boolean;
  updatedAt: string;
  updatedBy: string | null;
  storage: SectionState;
  ai: SectionState;
  email: SectionState;
  push: SectionState;
}

export interface IntegrationTestResult {
  ok: boolean;
  message: string;
}

export type FieldKind = "text" | "number" | "boolean" | "select" | "textarea";

export interface FieldDef {
  name: string;
  label: string;
  kind: FieldKind;
  help?: string;
  placeholder?: string;
  required?: boolean;
  dependsOn?: string;
  wide?: boolean;
  rows?: number;
}

export interface SecretDef {
  name: string;
  label: string;
  help?: string;
  showWhen?: { field: string; value: string };
}

export interface SectionDef {
  title: string;
  description: string;
  fields: FieldDef[];
  secrets: SecretDef[];
}
