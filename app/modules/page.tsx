import type { Metadata } from "next";
import { ContentErrorPanel } from "@/components/content-error";
import { ModuleCard } from "@/components/module-card";
import { SampleBanner } from "@/components/sample-banner";
import { toSummary } from "@/lib/catalog";
import { tryLoadToolkit } from "@/lib/content";

export const metadata: Metadata = { title: "Modules" };

export default function ModulesPage() {
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return <ContentErrorPanel details={loaded.details} />;
  const modules = loaded.data.modules.map(toSummary);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-pine">Modules</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">Short practices, not a course catalog</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-ink-soft">
        Each module is a path: a short read, a flawed AI sample, a check, and a reflection you can take back to class.
      </p>
      <div className="mt-6">
        <SampleBanner show={loaded.data.meta.sample} about={loaded.data.meta.about} />
      </div>
      <ul className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => (
          <li key={module.id}>
            <ModuleCard module={module} />
          </li>
        ))}
      </ul>
    </div>
  );
}
