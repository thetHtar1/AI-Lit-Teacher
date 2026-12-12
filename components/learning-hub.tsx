"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { InterfaceLab } from "@/components/interface-lab";
import { Examples, Video } from "@/components/lesson-media";
import { PracticePanel } from "@/components/practice-panel";
import { QuizPanel } from "@/components/quiz-panel";
import { Bar, Badge, eyebrow, Heading, HeroArt, iconButton, num, padPanel, panel, primary, secondary, Tile } from "@/components/hub-ui";
import { course, lessonCounts, lessonKey, MODULE_TONES } from "@/lib/course";
import { LAB_TITLE } from "@/lib/lab";
import {
  courseSnapshot,
  earnBadge,
  loadProgress,
  markLessonComplete,
  moduleChecklist,
  previewProgress,
  recordQuizScore,
  STORAGE_KEY,
  type Progress,
} from "@/lib/progress";

type View = "home" | "module" | "lesson" | "activity" | "quiz" | "completion" | "onboarding";

function walkthrough(moduleIndex: number): string[] {
  return [
    "Start by naming what students should learn.",
    course.modules[moduleIndex].tip,
    "Make any necessary edits before sharing the material.",
  ];
}

export function LearningHub({
  initialProgress,
  persist = true,
}: {
  initialProgress?: Progress;
  persist?: boolean;
}) {
  const [view, setView] = useState<View>("home");
  const [moduleId, setModuleId] = useState(initialProgress?.resume[0] ?? previewProgress.resume[0]);
  const [lesson, setLesson] = useState(initialProgress?.resume[1] ?? previewProgress.resume[1]);
  const [opened, setOpened] = useState<number[]>([]);
  const [mobile, setMobile] = useState(false);
  const [progress, setProgress] = useState<Progress>(initialProgress ?? previewProgress);
  const [hydrated, setHydrated] = useState(!persist || initialProgress !== undefined);
  const main = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const mod = course.modules[moduleId];
  const snapshot = courseSnapshot(progress, lessonCounts);
  const checklist = moduleChecklist(progress, moduleId, mod.lessons.length);

  useEffect(() => {
    if (!persist || initialProgress) return;
    setProgress(loadProgress(window.localStorage.getItem(STORAGE_KEY), lessonCounts));
    setHydrated(true);
  }, [persist, initialProgress]);

  useEffect(() => {
    if (!persist || !hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress, persist, hydrated]);

  const onEarn = useCallback((index: number) => {
    setProgress((current) => earnBadge(current, index));
  }, []);

  const focusContent = () => {
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  };

  function go(next: View, id = moduleId, nextLesson = lesson) {
    setView(next);
    setModuleId(id);
    setLesson(nextLesson);
    setMobile(false);
    if (next === "lesson" || next === "quiz") {
      setProgress((current) => ({ ...current, resume: [id, nextLesson] }));
    }
    window.scrollTo(0, 0);
    focusContent();
  }

  function finishLesson() {
    const next = markLessonComplete(progress, moduleId, lesson);
    const upcoming = mod.lessons.findIndex((_, index) => !next.doneLessons.includes(lessonKey(moduleId, index)));
    setProgress(next);
    if (upcoming >= 0) go("lesson", moduleId, upcoming);
    else go("module");
  }

  const navButton = (active: boolean) =>
    `flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition ${active ? "bg-[#eaf0ff] text-brand" : "text-muted hover:bg-paper hover:text-ink"}`;

  const nav = (scope: string) => (
    <>
      <div className="flex min-h-[73px] items-center gap-3 border-b border-line px-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white"><Icon name="book" size={23} /></span>
        <div>
          <p className="font-display text-xl font-bold leading-tight tracking-tight">{course.hubName}</p>
          <p className="text-sm text-muted">{course.hubTagline}</p>
        </div>
      </div>
      <nav aria-label="Course navigation" className="space-y-1 p-4">
        <button aria-current={view === "home" ? "page" : undefined} className={navButton(view === "home")} onClick={() => go("home")}>
          <Icon name="home" size={18} /> Course overview
        </button>
        <button aria-current={view === "completion" ? "page" : undefined} className={navButton(view === "completion")} onClick={() => go("completion")}>
          <Icon name="award" size={19} /> My progress
        </button>
        <div className="pt-3">
          <button
            aria-current={view === "onboarding" ? "page" : undefined}
            onClick={() => go("onboarding")}
            className={`${navButton(view === "onboarding")} min-h-14 border border-[#dce5fb] py-2 ${view === "onboarding" ? "" : "bg-[#f6f8ff]"}`}
          >
            <Icon name={snapshot.onboardingDone ? "check" : "flask"} size={19} className={`shrink-0 ${snapshot.onboardingDone ? "text-success" : "text-brand"}`} />
            <span className="leading-snug">{LAB_TITLE}</span>
          </button>
        </div>
        <p className={`${eyebrow} px-3 pb-2 pt-6 text-muted`}>Course modules</p>
        {course.modules.map((item, index) => {
          const open = opened.includes(index);
          const active = view !== "home" && view !== "completion" && view !== "onboarding" && moduleId === index;
          const complete = moduleDone(index);
          return (
            <div key={item.id}>
              <div className={`group flex rounded-lg ${active ? "bg-[#eaf0ff] text-brand" : "text-muted hover:bg-paper"}`}>
                <button aria-current={active && view === "module" ? "page" : undefined} className="flex min-h-[50px] min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 pl-2.5 text-left text-sm font-medium leading-snug hover:text-brand" onClick={() => go("module", index, 0)}>
                  <span aria-label={complete ? "Completed" : undefined} className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${complete ? "bg-emerald-100 text-success" : "bg-[#eef2f8] text-muted"}`}>
                    {complete ? <Icon name="check" size={15} /> : num(index)}
                  </span>
                  {item.title}
                </button>
                <button aria-label={`${open ? "Collapse" : "Expand"} ${item.title}`} aria-expanded={open} aria-controls={`${scope}-nav-module-${index}`} onClick={() => setOpened(open ? opened.filter((itemId) => itemId !== index) : [...opened, index])} className="grid min-h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-blue-100">
                  <Icon name={open ? "down" : "chevron"} size={15} />
                </button>
              </div>
              <div hidden={!open} id={`${scope}-nav-module-${index}`} className="ml-5 border-l border-line pl-2">
                {item.lessons.map((text, lessonIndex) => (
                  <button key={text} aria-current={view === "lesson" && moduleId === index && lesson === lessonIndex ? "page" : undefined} className={navButton(view === "lesson" && moduleId === index && lesson === lessonIndex)} onClick={() => go("lesson", index, lessonIndex)}>
                    {progress.doneLessons.includes(lessonKey(index, lessonIndex)) && <Icon name="check" size={15} />} {text}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="mt-auto p-4">
        <div className="rounded-xl border border-line bg-paper p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold">
            <span>Your progress</span>
            <span className="text-success">{snapshot.percent}%</span>
          </div>
          <Bar value={snapshot.percent} name="Sidebar course progress" />
          <p className="mt-2 text-sm text-muted">{snapshot.totalDone} of {snapshot.total} modules complete</p>
        </div>
      </div>
    </>
  );

  function moduleDone(index: number) {
    return course.modules[index].lessons.every((_, lessonIndex) => progress.doneLessons.includes(lessonKey(index, lessonIndex)))
      && progress.scores[String(index)] !== undefined;
  }

  const back = (next: View, text: string) => (
    <button className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:underline" onClick={() => go(next)}>
      <Icon name="back" size={17} />
      {text}
    </button>
  );

  const currentModule = course.modules[snapshot.currentModule];
  const continueTitle = snapshot.finishedCourse
    ? "You’ve finished the course"
    : snapshot.completedModules === course.modules.length
      ? LAB_TITLE
      : snapshot.resumeQuiz
        ? "Check your understanding"
        : currentModule.lessons[snapshot.currentLesson];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-white lg:flex">{nav("desktop")}</aside>
      <div className="min-w-0">
        <header className="flex min-h-[73px] items-center justify-between gap-2 border-b border-line bg-white px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm sm:gap-3">
            <button ref={menuToggle} aria-label={mobile ? "Close course menu" : "Open course menu"} aria-expanded={mobile} aria-controls="mobile-course-menu" className={`${iconButton} lg:hidden`} onClick={() => setMobile(!mobile)}>
              <Icon name={mobile ? "close" : "menu"} />
            </button>
            <span className="hidden text-muted sm:inline">Learning Hub</span>
            <Icon name="chevron" size={14} className="hidden shrink-0 text-muted sm:block" />
            <button onClick={() => go("home")} className="min-h-11 rounded text-left font-semibold hover:text-brand">{course.courseLabel}</button>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full border border-[#dce5fb] bg-[#f2f6ff] px-3 py-1.5 text-sm font-semibold text-[#284686]">
            <span className="size-2 rounded-full bg-[#466bd4]" /> Self-paced
          </span>
        </header>
        <aside id="mobile-course-menu" hidden={!mobile} className="border-b border-line bg-white lg:hidden" onKeyDown={(event) => { if (event.key === "Escape") { setMobile(false); menuToggle.current?.focus(); } }}>
          {mobile && nav("mobile")}
        </aside>
        <main ref={main} tabIndex={-1} className="mx-auto max-w-[1320px] px-4 py-6 outline-none sm:px-8 sm:py-7">
          {view === "home" && (
            <>
              <section className="relative isolate overflow-hidden rounded-[20px] bg-[linear-gradient(112deg,#2147bc_4%,#325bd4_65%,#474bc1)] px-5 py-7 text-white sm:px-8 sm:py-8 xl:px-9">
                <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] max-w-[500px] md:block"><HeroArt /></div>
                <div className="relative md:max-w-[63%]">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-[#2448af] px-3 py-1.5 text-sm font-semibold">
                    <Icon name="spark" size={16} /> {course.heroEyebrow}
                  </div>
                  <h1 className="font-display text-[34px] font-bold leading-[1.06] tracking-[-.035em] sm:text-[44px] xl:text-[49px]">
                    Solving Common Teacher<br className="hidden xl:block" /> Challenges with AI
                  </h1>
                  <p className="mt-4 max-w-[485px] text-[15px] leading-relaxed text-[#f0f4ff]">{course.heroSummary}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#f0f4ff]">
                    <span className="flex items-center gap-2"><Icon name="layers" size={17} /> {snapshot.total} modules</span>
                    <span className="flex items-center gap-2"><Icon name="clock" size={17} /> {course.durationLabel}</span>
                    <span className="flex items-center gap-2"><Icon name="target" size={17} /> Hands-on practice</span>
                  </div>
                </div>
              </section>
              <section aria-label="Course progress overview" className={`${panel} mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5`}>
                <Tile icon="target" className="bg-[#e4f5ee] text-success" />
                <div className="mr-auto">
                  <h2 className="text-sm font-bold">Your course progress</h2>
                  <p className="mt-1 text-sm text-muted">{snapshot.totalDone} of {snapshot.total} modules completed</p>
                </div>
                <div className="flex min-w-[min(100%,250px)] flex-1 items-center gap-3 sm:max-w-[420px]">
                  <div className="flex-1"><Bar value={snapshot.percent} name="Course progress" /></div>
                  <strong className="text-sm text-success">{snapshot.percent}%</strong>
                </div>
              </section>
              <div className="mt-7 grid gap-5 xl:grid-cols-[1.9fr_1fr]">
                <section className={`${panel} p-5 sm:px-6`}>
                  <p className={`${eyebrow} flex items-center gap-2 text-brand`}>
                    <Icon name={snapshot.finishedCourse ? "award" : "play"} size={16} /> {snapshot.finishedCourse ? "Course complete" : "Continue learning"}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-muted">
                    {snapshot.finishedCourse
                      ? `${snapshot.total} of ${snapshot.total} modules completed`
                      : snapshot.completedModules === course.modules.length
                        ? "Onboarding module"
                        : `Module ${num(snapshot.currentModule)} · ${snapshot.resumeQuiz ? "Knowledge check" : `Lesson ${snapshot.currentLesson + 1} of ${currentModule.lessons.length}`}`}
                  </p>
                  <h2 className="mt-1 font-display text-[25px] font-bold leading-tight tracking-tight">{continueTitle}</h2>
                  <p className="mb-4 mt-2 text-sm leading-relaxed text-muted">
                    {snapshot.finishedCourse
                      ? "See your course milestone and revisit any topic."
                      : snapshot.completedModules === course.modules.length
                        ? "Earn all four practice badges to finish the course."
                        : currentModule.description}
                  </p>
                  <button
                    className={primary}
                    onClick={() => go(
                      snapshot.finishedCourse ? "completion" : snapshot.completedModules === course.modules.length ? "onboarding" : snapshot.resumeQuiz ? "quiz" : "lesson",
                      snapshot.currentModule,
                      snapshot.currentLesson,
                    )}
                  >
                    {snapshot.finishedCourse ? "View completion" : snapshot.completedModules === course.modules.length ? "Open interface lab" : snapshot.resumeQuiz ? "Open module quiz" : "Resume lesson"}
                    <Icon name="arrow" size={17} />
                  </button>
                </section>
                <section className="rounded-2xl border border-[#d6def4] bg-[#eef3ff] p-5 sm:px-6">
                  <p className={`${eyebrow} flex items-center gap-2 text-brand`}><Icon name="flask" size={17} /> Onboarding lab</p>
                  <h2 className="mt-2 font-display text-xl font-bold">{LAB_TITLE}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{course.onboardingSummary}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button className={secondary} onClick={() => go("onboarding")}>{snapshot.onboardingDone ? "Revisit lab" : "Open practice lab"} <Icon name="arrow" size={16} /></button>
                    <Badge name={`${progress.badges.length}/4 badges`} earned={snapshot.onboardingDone} />
                  </div>
                </section>
              </div>
              <section className="mt-7" aria-labelledby="modules-heading">
                <div className="mb-4">
                  <h2 id="modules-heading" className="font-display text-[27px] font-bold tracking-tight">Course modules</h2>
                  <p className="mt-1 text-sm text-muted">{course.overallGoal}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {course.modules.map((item, index) => {
                    const complete = moduleDone(index);
                    const started = index === snapshot.currentModule || progress.scores[String(index)] !== undefined || item.lessons.some((_, lessonIndex) => progress.doneLessons.includes(lessonKey(index, lessonIndex)));
                    return (
                      <button key={item.id} onClick={() => go("module", index, 0)} className={`${panel} group min-w-0 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md active:translate-y-0`}>
                        <div className="flex items-start justify-between gap-2">
                          <Tile icon={item.icon} className={MODULE_TONES[index]} />
                          <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${complete ? "bg-emerald-100 text-success" : started ? "bg-blue-100 text-brand" : "bg-paper text-muted"}`}>
                            {complete && <Icon name="check" size={13} />} {complete ? "Completed" : started ? "In progress" : "Not started"}
                          </span>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-muted">Module {num(index)}</p>
                        <h3 className="mt-1 font-display text-lg font-bold group-hover:text-brand">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
          {view === "onboarding" && (
            <>
              {back("home", "Course overview")}
              <InterfaceLab badges={progress.badges} onEarn={onEarn} onCourse={() => go("home")} />
            </>
          )}
          {view === "module" && (
            <>
              {back("home", "Course overview")}
              <Heading eyebrow={`Module ${num(moduleId)} of 07`} title={mod.title} description={mod.purpose} />
              <section className={`${padPanel} mb-5`}>
                <p className={`${eyebrow} text-brand`}>Teacher pain point</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{mod.painPoint}</p>
              </section>
              <div className={`${padPanel} mb-5`}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold">Module checklist</h2>
                  <span className="text-sm font-semibold text-muted">
                    {checklist.lessonsDone} of {checklist.lessonCount} lessons complete · {checklist.quizTaken ? `Best quiz score: ${checklist.bestScore}%` : "Quiz not taken"}
                  </span>
                </div>
                <Bar name="Module progress" value={checklist.percent} />
              </div>
              <div className="grid gap-4">
                {mod.lessons.map((name, index) => {
                  const done = progress.doneLessons.includes(lessonKey(moduleId, index));
                  return (
                    <details key={`${mod.id}-${name}`} className={`${panel} group`}>
                      <summary className="flex min-h-[72px] list-none items-center gap-3 rounded-2xl p-4 hover:bg-blue-50">
                        <Tile icon={done ? "check" : "book"} className={done ? "bg-emerald-100 text-success" : "bg-blue-50 text-brand"} />
                        <span className="flex-1">
                          <span className="block text-sm text-muted">Lesson {index + 1} · {done ? "Complete" : "5 min"}</span>
                          <strong className="font-display text-lg">{name}</strong>
                        </span>
                        <Icon name="down" className="shrink-0 group-open:rotate-180" />
                      </summary>
                      <div className="border-t border-line p-4">
                        <p className="mb-3 text-sm text-muted">{mod.lessonBlocks[index][0]?.text ?? mod.support}</p>
                        <button className={primary} onClick={() => go("lesson", moduleId, index)}>Open lesson <Icon name="arrow" size={17} /></button>
                      </div>
                    </details>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className={secondary} onClick={() => go("activity")}>Practice activity</button>
                <button className={primary} onClick={() => go("quiz")}>Module quiz <Icon name="arrow" size={17} /></button>
              </div>
            </>
          )}
          {view === "lesson" && (
            <>
              {back("module", `Module ${num(moduleId)} overview`)}
              <Heading eyebrow={`Module ${num(moduleId)} · Lesson ${lesson + 1} of ${mod.lessons.length}`} title={mod.lessons[lesson]} description={mod.purpose} />
              <div className="grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]">
                <div className="space-y-5">
                  <Video key={`${moduleId}-${lesson}`} title={mod.lessons[lesson]} tips={walkthrough(moduleId)} />
                  <section className={padPanel}>
                    <h2 className="font-display text-xl font-bold">Put it into practice</h2>
                    <div className="my-3 space-y-3">
                      {mod.lessonBlocks[lesson].map((block) => (
                        <div key={block.label}>
                          <h3 className="text-sm font-bold">{block.label}</h3>
                          <p className="text-sm leading-relaxed text-muted">{block.text}</p>
                        </div>
                      ))}
                    </div>
                    <details className="mb-4 rounded-lg border border-line bg-paper px-3">
                      <summary className="flex min-h-11 items-center gap-2 text-sm font-semibold"><Icon name="bulb" size={17} /> Reveal a teaching tip</summary>
                      <p className="pb-3 text-sm text-muted">{mod.tip}</p>
                    </details>
                    <button className={secondary} onClick={() => go("activity")}>Open practice lab <Icon name="arrow" size={17} /></button>
                  </section>
                </div>
                <Examples key={`${moduleId}-${lesson}`} module={mod} />
              </div>
              <div className="mt-5">
                <button className={primary} onClick={finishLesson}>
                  <Icon name="check" size={18} />
                  {progress.doneLessons.includes(lessonKey(moduleId, lesson)) ? "Continue" : "Mark lesson complete"}
                </button>
              </div>
            </>
          )}
          {view === "activity" && (
            <>
              {back("module", `Module ${num(moduleId)} overview`)}
              <Heading eyebrow={`Module ${num(moduleId)} · Practice lab`} title="Try it with a classroom task" description="Build a prompt you can reuse, or match common problems to practical solutions." />
              <PracticePanel key={mod.id} module={mod} onQuiz={() => go("quiz")} />
            </>
          )}
          {view === "quiz" && (
            <>
              {back("module", `Module ${num(moduleId)} overview`)}
              <Heading eyebrow={`Module ${num(moduleId)} · Knowledge check`} title="Check your understanding" description={`Three low-stakes questions about ${mod.short.toLowerCase()}. You can retry any answer and see why it works.`} />
              <QuizPanel
                key={mod.id}
                module={mod}
                onResult={(score) => setProgress((current) => recordQuizScore(current, moduleId, score))}
                onNext={() => go(moduleId < course.modules.length - 1 ? "module" : "completion", Math.min(course.modules.length - 1, moduleId + 1), 0)}
                hasNext={moduleId < course.modules.length - 1}
              />
            </>
          )}
          {view === "completion" && (
            <>
              {back("home", "Course overview")}
              <Heading eyebrow="Your learning journey" title="My course progress" description="See how far you’ve come and choose what to tackle next." />
              <section className={`${panel} border-[#cbd9f3] bg-[radial-gradient(ellipse_at_top,#e8efff,white_72%)] p-6 text-center sm:p-9`}>
                <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-emerald-100 text-success"><Icon name="award" size={34} /></div>
                <p className={`${eyebrow} text-brand`}>{snapshot.finishedCourse ? "Certificate of completion" : "Completion milestone"}</p>
                <h2 className="mx-auto my-3 max-w-lg font-display text-3xl font-bold">{course.title}</h2>
                <p className="text-muted">
                  {snapshot.finishedCourse
                    ? `You finished all ${snapshot.total} modules. ${course.outcome}`
                    : `${snapshot.totalDone} of ${snapshot.total} modules complete. ${course.outcome}`}
                </p>
                <div className="mx-auto mt-5 max-w-sm"><Bar name="Completion progress" value={snapshot.percent} /></div>
                <p className="mt-2 text-sm font-bold text-success">{snapshot.percent}% complete</p>
                <p className="mt-3 text-sm text-muted">Progress stays in this browser.</p>
              </section>
              <div className="mt-5 grid gap-2">
                <button className={`${panel} flex min-h-14 items-center gap-3 px-4 py-2 text-left text-sm font-semibold hover:bg-blue-50`} onClick={() => go("onboarding")}>
                  <Icon name={snapshot.onboardingDone ? "check" : "flask"} size={18} className={`shrink-0 ${snapshot.onboardingDone ? "text-success" : "text-brand"}`} />
                  <span className="flex-1">{LAB_TITLE}</span>
                  <span className={snapshot.onboardingDone ? "text-success" : "text-muted"}>{snapshot.onboardingDone ? "Complete" : `${progress.badges.length}/4 badges`}</span>
                  <Icon name="chevron" size={16} className="shrink-0" />
                </button>
                {course.modules.map((item, index) => {
                  const complete = moduleDone(index);
                  return (
                    <button key={item.id} className={`${panel} flex min-h-14 items-center gap-3 px-4 py-2 text-left text-sm font-semibold hover:bg-blue-50`} onClick={() => go("module", index, 0)}>
                      <span className={complete ? "text-success" : "text-muted"}>{complete ? <Icon name="check" size={18} /> : num(index)}</span>
                      <span className="flex-1">{item.title}</span>
                      <span className={complete ? "text-success" : "text-muted"}>{complete ? "Complete" : "To do"}</span>
                      <Icon name="chevron" size={16} className="shrink-0" />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
