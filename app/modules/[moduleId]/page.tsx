import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentErrorPanel } from "@/components/content-error";
import { ModulePlayer } from "@/components/module-player";
import { findStep } from "@/lib/catalog";
import { tryLoadToolkit } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}): Promise<Metadata> {
  const { moduleId } = await params;
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return { title: "Module" };
  const module = loaded.data.modules.find((item) => item.id === moduleId);
  return { title: module?.title ?? "Module" };
}

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ moduleId: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const { moduleId } = await params;
  const { step } = await searchParams;
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return <ContentErrorPanel details={loaded.details} />;

  const module = loaded.data.modules.find((item) => item.id === moduleId);
  if (!module) notFound();

  const active = findStep(module, step);
  const scenarios = loaded.data.scenarios.filter((scenario) => scenario.moduleId === module.id);

  return <ModulePlayer module={module} scenarios={scenarios} initialStepId={active.id} />;
}
