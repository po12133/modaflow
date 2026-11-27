import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/common";
import { TutorialList } from "@/components/tutorials/tutorial-list";
import { TUTORIALS } from "@/config/tutorials";

export const metadata: Metadata = { title: "Tutoriales" };

export default function TutorialsPage() {
  return (
    <div className="grid gap-5">
      <PageHeader title="Tutoriales" description="Aprende cada proceso paso a paso, con ejemplos animados." />
      <TutorialList tutorials={TUTORIALS} />
    </div>
  );
}
