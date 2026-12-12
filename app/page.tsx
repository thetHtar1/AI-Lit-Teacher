import { ContentErrorPanel } from "@/components/content-error";
import { HomeScreen } from "@/components/home-screen";
import { scenarioHints, toSummary } from "@/lib/catalog";
import { tryLoadToolkit } from "@/lib/content";

export default function HomePage() {
  const loaded = tryLoadToolkit();
  if (!loaded.ok) return <ContentErrorPanel details={loaded.details} />;

  return (
    <HomeScreen
      sample={loaded.data.meta.sample}
      about={loaded.data.meta.about}
      modules={loaded.data.modules.map(toSummary)}
      hints={scenarioHints(loaded.data.scenarios)}
    />
  );
}
