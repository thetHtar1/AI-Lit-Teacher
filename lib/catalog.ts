import type {
  CourseModule,
  ModuleStep,
  ModuleSummary,
  Scenario,
  ScenarioHint,
  ScenarioMeta,
  ToolkitData,
} from "@/lib/types";

export function toSummary(module: CourseModule): ModuleSummary {
  const { steps, ...rest } = module;
  return {
    ...rest,
    stepCount: steps.length,
    scenarioCount: steps.filter((step) => step.type === "scenario").length,
  };
}

export function scenarioHints(scenarios: Scenario[]): ScenarioHint[] {
  return scenarios.map((scenario) => ({
    moduleId: scenario.moduleId,
    title: scenario.title,
    subject: scenario.subject,
    context: scenario.context,
  }));
}

export function scenarioMetas(data: ToolkitData): ScenarioMeta[] {
  return data.scenarios.map((scenario) => {
    const module = data.modules.find((item) => item.id === scenario.moduleId);
    const step = module?.steps.find(
      (item) => item.type === "scenario" && item.scenarioId === scenario.id,
    );
    return {
      id: scenario.id,
      title: scenario.title,
      moduleId: scenario.moduleId,
      moduleTitle: module?.title ?? scenario.moduleId,
      stepId: step?.id ?? null,
      subject: scenario.subject,
      gradeBand: scenario.gradeBand,
      estimatedMinutes: scenario.estimatedMinutes,
    };
  });
}

export function stepKey(moduleId: string, stepId: string): string {
  return `${moduleId}:${stepId}`;
}

export function findStep(module: CourseModule, stepId: string | undefined): ModuleStep {
  return module.steps.find((step) => step.id === stepId) ?? module.steps[0];
}
