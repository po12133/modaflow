import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { PageHeader } from "@/components/dashboard/common";
import { TutorialPlayer } from "@/components/tutorials/tutorial-player";
import { findTutorial, TUTORIALS, tutorialNeighbors } from "@/config/tutorials";

export function generateStaticParams() {
  return TUTORIALS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/dashboard/tutoriales/[slug]">): Promise<Metadata> {
  const tutorial = findTutorial((await params).slug);
  return { title: tutorial ? tutorial.title : "Tutorial" };
}

export default async function TutorialPage({ params }: PageProps<"/dashboard/tutoriales/[slug]">) {
  const tutorial = findTutorial((await params).slug);
  if (!tutorial) notFound();
  const { previous, next } = tutorialNeighbors(tutorial.slug);
  return (
    <div className="grid gap-5">
      <Breadcrumbs items={[{ label: "Tutoriales", href: "/dashboard/tutoriales" }, { label: tutorial.title }]} />
      <PageHeader title={tutorial.title} description={tutorial.summary} />
      <TutorialPlayer key={tutorial.slug} tutorial={tutorial} previous={previous} next={next} />
    </div>
  );
}
