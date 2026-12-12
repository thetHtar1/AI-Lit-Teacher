import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentErrorPanel } from "@/components/content-error";
import { ScenarioPractice } from "@/components/scenario-practice";
import { tryLoadToolkit } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ scenarioId: string }>;
}): Promise<Metadata> {
  const { scenarioId } = await params;
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return { title: "Practice" };
  const scenario = loaded.data.scenarios.find((item) => item.id === scenarioId);
  return { title: scenario?.title ?? "Practice" };
}

export default async function PracticePage({ params }: { params: Promise<{ scenarioId: string }> }) {
  const { scenarioId } = await params;
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return <ContentErrorPanel details={loaded.details} />;

  const scenario = loaded.data.scenarios.find((item) => item.id === scenarioId);
  if (!scenario) notFound();

  const module = loaded.data.modules.find((item) => item.id === scenario.moduleId);
  const step = module?.steps.find((item) => item.type === "scenario" && item.scenarioId === scenario.id);
  const returnHref = module && step ? `/modules/${module.id}?step=${step.id}` : module ? `/modules/${module.id}` : "/modules";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-soft">
        <Link href="/modules" className="font-semibold text-pine hover:text-pine-dark">
          Modules
        </Link>
        {module ? (
          <>
            <span aria-hidden="true"> / </span>
            <Link href={`/modules/${module.id}`} className="font-semibold text-pine hover:text-pine-dark">
              {module.title}
            </Link>
          </>
        ) : null}
      </p>
      <div className="mt-6">
        <ScenarioPractice
          scenario={scenario}
          returnHref={returnHref}
          returnLabel={module ? `Back to ${module.title}` : "Back to modules"}
          titleAs="h1"
        />
      </div>
    </div>
  );
}
