export type MockBlock =
  | { kind: "title"; text: string; note?: string }
  | { kind: "button"; text: string; tone?: "primary" | "dark" | "outline" }
  | { kind: "input"; label: string; value?: string }
  | { kind: "photo"; label: string; filled?: boolean }
  | { kind: "chips"; items: string[]; selected?: number }
  | { kind: "row"; text: string; note?: string; badge?: string }
  | { kind: "total"; label: string; value: string }
  | { kind: "notice"; text: string };

export interface TutorialStep {
  title: string;
  text: string;
  screen: string;
  blocks: MockBlock[];
  tap?: number;
}

export type TutorialIcon = "camera" | "cart" | "globe" | "inbox" | "boxes" | "chart" | "card";

export interface Tutorial {
  slug: string;
  title: string;
  summary: string;
  icon: TutorialIcon;
  href: string;
  steps: TutorialStep[];
}
