import type { Metadata } from "next";
import { ContentErrorPanel } from "@/components/content-error";
import { ProgressDashboard } from "@/components/progress-dashboard";
import { scenarioMetas } from "@/lib/catalog";
import { tryLoadToolkit } from "@/lib/content";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return <ContentErrorPanel details={loaded.details} />;

  return (
    <ProgressDashboard
      modules={loaded.data.modules}
      scenarios={scenarioMetas(loaded.data)}
      credential={loaded.data.meta.credential}
      displayTitle={loaded.data.meta.title}
    />
  );
}
