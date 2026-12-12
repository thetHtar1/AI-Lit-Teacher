"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Badge, Bar, eyebrow, HeroArt, iconButton, padPanel, Pin, primary, secondary, Tile } from "@/components/hub-ui";
import { agentBadgeEarned, badgeEarned, LAB_TITLE, lessonPlanFromIdea, refineLessonPlan, TOOL_NAMES, type LessonPlan } from "@/lib/lab";
import { checkRewrite, exampleResponse, rewritePrompt } from "@/lib/prompts";
import { Video } from "@/components/lesson-media";

const chatTools = [
  { name: "Grok", mark: "G", brand: "bg-[#222735] text-white", surface: "bg-[#f3f5f8]", sample: "Suggest a five-minute Grade 5 warm-up to introduce the water cycle." },
  { name: "ChatGPT", mark: "C", brand: "bg-[#dff3e9] text-[#155642]", surface: "bg-[#f1f7f4]", sample: "Draft three Grade 4 exit-ticket questions on equivalent fractions, with an answer key." },
  { name: "Claude", mark: "✳", brand: "bg-[#f8e9df] text-[#8a4225]", surface: "bg-[#fcf6f1]", sample: "Write three discussion questions about character motivation for Grade 6 readers." },
];
const labInput = "w-full min-w-0 rounded-lg border border-line bg-white px-3 py-2.5 text-sm leading-relaxed placeholder:text-muted";
const chatHints = [
  ["Conversation history", "Return to an earlier exchange without starting over. Try the clock icon to view your practice history."],
  ["Copy response", "Copy a draft into your own planning document. Read it and verify important claims before sharing it."],
  ["Regenerate", "Ask for a different response to the same prompt. A new draft is not necessarily more accurate."],
  ["Prompt input", "Type a task here. Include the audience, goal, and the format you need, then press Send."],
];

function ChatSimulation({
  tool,
  index,
  earned,
  onEarn,
}: {
  tool: (typeof chatTools)[number];
  index: number;
  earned: boolean;
  onEarn: (index: number) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const [variant, setVariant] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [pin, setPin] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [previous, setPrevious] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const response = active ? exampleResponse(active, variant) : [];

  const activate = (text: string) => {
    setActive(text);
    setVariant(0);
    setNotice("");
  };

  function send() {
    if (!prompt.trim()) return;
    const text = prompt.trim();
    setHistory((items) => [text, ...items.filter((item) => item !== text)]);
    activate(text);
  }

  function uncover(hotspot: number) {
    setPin(pin === hotspot ? null : hotspot);
    setSeen((list) => (list.includes(hotspot) ? list : [...list, hotspot]));
  }

  useEffect(() => {
    if (badgeEarned(history.length, seen.length, chatHints.length) && !earned) onEarn(index);
  }, [history.length, seen.length, earned, index, onEarn]);

  const hotspot = (hotspot: number) => (
    <Pin number={hotspot + 1} name={chatHints[hotspot][0]} selected={pin === hotspot} seen={seen.includes(hotspot)} onClick={() => uncover(hotspot)} />
  );

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-line bg-white shadow-[0_2px_5px_#20396605]">
      <div className="flex items-center justify-between gap-2 p-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl font-display font-bold ${tool.brand}`}>{tool.mark}</span>
          <h3 className="font-display text-lg font-bold">{tool.name}</h3>
        </div>
        <Badge name={earned ? "Earned" : `${seen.length}/4 found`} earned={earned} />
      </div>
      <div className={`mx-3 rounded-xl border border-line ${tool.surface}`}>
        <div className="flex min-h-12 items-center justify-between gap-1 border-b border-line px-2 sm:px-3">
          <span className="text-sm font-semibold">{index === 1 ? "ChatGPT workspace" : index === 0 ? "Grok workspace" : "Claude workspace"}</span>
          <div className="flex">
            {hotspot(0)}
            <button type="button" aria-label={`${tool.name} conversation history`} aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)} className={iconButton}>
              <Icon name="history" size={18} />
            </button>
          </div>
        </div>
        {showHistory && (
          <div className="border-b border-line bg-white p-3">
            <p className="text-sm font-bold">Practice history</p>
            {history.length === 0 ? <p className="mt-1 text-sm text-muted">Prompts appear here after you send them.</p> : history.map((text) => (
              <button key={text} onClick={() => { activate(text); setShowHistory(false); }} className="block min-h-11 w-full break-words rounded-md px-2 text-left text-sm hover:bg-blue-50">{text}</button>
            ))}
          </div>
        )}
        <div className="min-h-[170px] space-y-2 p-3 text-sm" aria-live="polite">
          {active ? (
            <>
              <p className="ml-3 break-words rounded-xl bg-white p-2.5"><strong>You:</strong> {active}</p>
              <div className="rounded-xl border border-line bg-white p-2.5">
                <p className="font-semibold">Example response · {variant % 2 === 0 ? "Draft A" : "Draft B"}</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted">{response.map((line) => <li key={line}>{line}</li>)}</ol>
              </div>
            </>
          ) : (
            <div className="py-4">
              <p className="mb-1 font-display text-base font-bold">What are you planning?</p>
              <p className="text-muted">Send a practice prompt to see an example response here.</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-0.5 border-y border-line bg-white/65 px-2">
          <div className="flex items-center">
            {hotspot(1)}
            <button type="button" className={`${iconButton} disabled:text-slate-500`} aria-label={`Copy ${tool.name} response`} disabled={!active} onClick={async () => {
              try {
                await navigator.clipboard.writeText(response.join("\n"));
                setNotice("Example response copied.");
              } catch {
                setNotice("Clipboard unavailable. Select the response text to copy it.");
              }
            }}>
              <Icon name="copy" size={17} />
            </button>
          </div>
          <div className="flex items-center">
            {hotspot(2)}
            <button type="button" className={`${iconButton} disabled:text-slate-500`} aria-label={`Regenerate ${tool.name} response`} disabled={!active} onClick={() => { setVariant((value) => value + 1); setNotice("Another draft is ready to compare."); }}>
              <Icon name="refresh" size={19} />
            </button>
          </div>
        </div>
        <form className="p-2.5" onSubmit={(event) => { event.preventDefault(); send(); }}>
          <div className="flex items-center justify-between">
            <label className="px-1 text-sm font-bold" htmlFor={`lab-chat-${index}`}>Prompt input</label>
            {hotspot(3)}
          </div>
          <textarea ref={input} id={`lab-chat-${index}`} value={prompt} rows={2} maxLength={900} onChange={(event) => { setPrompt(event.target.value); setPrevious(""); setNotice(""); }} placeholder="Ask for a classroom resource…" className={labInput} />
          <button type="submit" disabled={!prompt.trim()} className={`${primary} mt-1 w-full`}>Send <Icon name="arrow" size={16} /></button>
        </form>
      </div>
      {pin !== null && (
        <div role="status" className="mx-3 mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
          <strong>{chatHints[pin][0]}</strong>
          <p className="mt-1 text-muted">{chatHints[pin][1]}</p>
        </div>
      )}
      <div className="mt-auto space-y-2 p-3">
        <button type="button" onClick={() => { setPrompt(tool.sample); setPrevious(""); setNotice("Example added. Send it or edit it first."); input.current?.focus(); }} className={`${secondary} w-full`}>Try this prompt</button>
        <button type="button" disabled={!prompt.trim() || !!previous} onClick={() => { setPrevious(prompt); setPrompt(rewritePrompt(prompt)); setNotice("Details added. Replace the bracketed placeholders before sending."); input.current?.focus(); }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-brand transition hover:bg-blue-50 disabled:text-muted">
          <Icon name="spark" size={16} /> Improve this prompt
        </button>
        <p className="text-sm text-muted" role="status">{notice}</p>
        {previous && (
          <details className="rounded-lg bg-paper px-3">
            <summary className="min-h-11 py-2.5 text-sm font-semibold">See original prompt</summary>
            <p className="break-words pb-3 text-sm text-muted">{previous}</p>
          </details>
        )}
      </div>
    </article>
  );
}

const agentExample = "Teach Grade 4 students to compare equivalent fractions using paper strips.";
const planFields = ["Lesson title", "Learning objective", "Classroom activity", "Exit-ticket question"];
const agentHints = [
  "Start with a lesson idea, then generate a draft made up of editable blocks.",
  "Click directly into a block to edit the lesson. Other blocks remain as they were.",
  "Use the side chat for a targeted revision. You can still edit the resulting blocks yourself.",
];

function AgentSimulation({ earned, onEarn }: { earned: boolean; onEarn: (index: number) => void }) {
  const [idea, setIdea] = useState("");
  const [source, setSource] = useState("");
  const [plan, setPlan] = useState<LessonPlan>(["", "", "", ""]);
  const [edit, setEdit] = useState(false);
  const [refine, setRefine] = useState("");
  const [refined, setRefined] = useState(false);
  const [notices, setNotices] = useState<string[]>([]);
  const [pin, setPin] = useState<number | null>(null);
  const ideaInput = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (agentBadgeEarned(Boolean(source), edit, refined) && !earned) onEarn(3);
  }, [source, edit, refined, earned, onEarn]);

  function generate() {
    const text = idea.trim();
    if (!text) return;
    setPlan(lessonPlanFromIdea(text));
    setNotices([]);
    setSource(text);
    setEdit(false);
    setRefined(false);
  }

  function revise() {
    if (!source || !refine.trim()) return;
    const result = refineLessonPlan(plan, refine);
    setNotices((items) => [...items, result.notice]);
    if (!result.ok) return;
    setPlan(result.plan);
    setRefined(true);
    setRefine("");
  }

  return (
    <section className="rounded-2xl border border-line bg-white shadow-[0_2px_5px_#20396605]">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl bg-[#eae8fd] p-4 text-[#403282] sm:px-5">
        <div className="flex items-center gap-3">
          <Tile icon="layers" className="bg-white text-[#543f99]" />
          <div>
            <p className="text-sm font-semibold">Structured lesson workspace</p>
            <h3 className="font-display text-xl font-bold">Mexty-style lesson agent</h3>
          </div>
        </div>
        <Badge name={earned ? "Practice earned" : `${Number(!!source) + Number(edit) + Number(refined)}/3 steps`} earned={earned} />
      </div>
      <div className="grid min-w-0 lg:grid-cols-[1.45fr_1fr]">
        <div className="min-w-0 space-y-4 p-4 sm:p-5">
          <form onSubmit={(event) => { event.preventDefault(); generate(); }}>
            <div className="flex items-center gap-1">
              <label htmlFor="lab-idea" className="text-sm font-bold">Start with a lesson idea</label>
              <Pin number={1} name="Lesson chat" selected={pin === 0} onClick={() => setPin(pin === 0 ? null : 0)} />
            </div>
            <textarea ref={ideaInput} id="lab-idea" className={labInput} rows={2} maxLength={650} placeholder="What would you like students to learn?" value={idea} onChange={(event) => setIdea(event.target.value)} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="submit" className={primary} disabled={!idea.trim()}><Icon name="spark" size={16} /> Generate outline</button>
              <button type="button" className={secondary} onClick={() => { setIdea(agentExample); ideaInput.current?.focus(); }}>Try this prompt</button>
            </div>
          </form>
          {pin !== null && <p role="status" className="rounded-lg bg-violet-50 p-3 text-sm text-[#45317d]">{agentHints[pin]}</p>}
          <div className="rounded-xl border border-line bg-paper p-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-lg font-bold">Editable lesson preview</h4>
              <Pin number={2} name="Editable blocks" selected={pin === 1} onClick={() => setPin(pin === 1 ? null : 1)} />
            </div>
            {source ? (
              <div className="space-y-3">
                {planFields.map((name, index) => (
                  <label key={name} className="block rounded-lg border border-line bg-white p-3 text-sm font-semibold">
                    <span className="mb-1 block text-[#543f99]">{name}</span>
                    {index === 0 ? (
                      <input className={labInput} value={plan[index]} onChange={(event) => { setPlan((current) => current.map((value, field) => (index === field ? event.target.value : value)) as LessonPlan); if (event.target.value.trim()) setEdit(true); }} />
                    ) : (
                      <textarea rows={2} className={labInput} value={plan[index]} onChange={(event) => { setPlan((current) => current.map((value, field) => (index === field ? event.target.value : value)) as LessonPlan); if (event.target.value.trim()) setEdit(true); }} />
                    )}
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#a4abc8] p-4 text-sm text-muted">Your title, objective, activity, and exit ticket will appear here as separate blocks.</p>
            )}
          </div>
        </div>
        <aside className="min-w-0 border-t border-line bg-[#f8f7fd] p-4 sm:p-5 lg:rounded-br-2xl lg:border-l lg:border-t-0">
          <div className="flex items-center justify-between gap-1">
            <h4 className="font-display text-lg font-bold">Refine with AI</h4>
            <Pin number={3} name="Refinement chat" selected={pin === 2} onClick={() => setPin(pin === 2 ? null : 2)} />
          </div>
          <p className="mb-3 text-sm text-muted">{source ? "Ask for one change and watch the relevant block update." : "Generate a lesson outline first to unlock the refinement chat."}</p>
          <div aria-live="polite" className="mb-3 max-h-48 space-y-2 overflow-y-auto">
            {notices.map((text, index) => <p key={`${text}-${index}`} className="rounded-lg border border-line bg-white p-3 text-sm">{text}</p>)}
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            {["Shorten the activity", "Add a scaffold", "Revise the exit ticket"].map((text) => (
              <button key={text} type="button" disabled={!source} onClick={() => setRefine(text)} className={`${secondary} disabled:bg-paper disabled:text-muted`}>{text}</button>
            ))}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); revise(); }}>
            <label htmlFor="lab-refine" className="text-sm font-bold">Refinement request</label>
            <textarea id="lab-refine" rows={2} disabled={!source} className={`${labInput} mt-1 disabled:bg-paper`} placeholder="e.g. Add a scaffold to the activity" value={refine} onChange={(event) => setRefine(event.target.value)} />
            <button className={`${primary} mt-2`} disabled={!source || !refine.trim()}>Apply refinement <Icon name="arrow" size={16} /></button>
          </form>
        </aside>
      </div>
    </section>
  );
}

function LabChallenge({ agent }: { agent: boolean }) {
  const weak = agent ? "I want to teach equivalent fractions." : "Make a worksheet about fractions.";
  const model = agent
    ? "Plan a 20-minute Grade 4 lesson on equivalent fractions. Include a learning objective, a paper-strip activity, and two exit-ticket questions."
    : "Create a Grade 4 worksheet on equivalent fractions. Include three visual questions, one written explanation, and an answer key.";
  const [draft, setDraft] = useState(weak);
  const [after, setAfter] = useState(model);
  const [split, setSplit] = useState(50);
  const [feedback, setFeedback] = useState("");

  function check() {
    setFeedback(checkRewrite(draft, agent));
    setAfter(draft.trim());
    setSplit(50);
  }

  return (
    <section className={padPanel}>
      <p className={`${eyebrow} text-brand`}>Mini challenge</p>
      <h3 className="mt-1 font-display text-xl font-bold">{agent ? "Turn this idea into a structured lesson request" : "Rewrite this weak prompt"}</h3>
      <p className="mb-4 mt-1 text-sm text-muted">{agent ? "Name the learners and specify at least one block you want in the plan." : "Name the learners and specify what should be included in the worksheet."}</p>
      <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <div className="min-w-0">
          <label htmlFor={agent ? "agent-draft" : "chat-draft"} className="text-sm font-bold">Your rewrite</label>
          <textarea id={agent ? "agent-draft" : "chat-draft"} rows={3} maxLength={650} className={`${labInput} mt-1`} value={draft} onChange={(event) => { setDraft(event.target.value); setFeedback(""); }} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button className={primary} disabled={!draft.trim()} onClick={check}>Check rewrite</button>
            <button className={secondary} onClick={() => { setAfter(model); setSplit(50); setFeedback("Model answer shown in the After panel."); }}>Show model answer</button>
          </div>
          <p role="status" className="mt-2 text-sm text-muted">{feedback}</p>
        </div>
        <div className="min-w-0 rounded-xl border border-line bg-paper p-3">
          <div className="grid gap-2" style={{ gridTemplateColumns: `minmax(0,${split}fr) minmax(0,${100 - split}fr)` }}>
            <div className="break-words rounded-lg bg-white p-2 sm:p-3">
              <p className="mb-1 text-sm font-bold text-muted">Before</p>
              <p className="text-sm">{weak}</p>
            </div>
            <div className="break-words rounded-lg bg-emerald-50 p-2 sm:p-3">
              <p className="mb-1 text-sm font-bold text-success">After</p>
              <p className="text-sm">{after}</p>
            </div>
          </div>
          <label className="mt-2 block text-sm font-semibold">
            Compare prompts
            <input type="range" min="35" max="65" value={split} onChange={(event) => setSplit(Number(event.target.value))} className="block h-11 w-full accent-brand" />
          </label>
        </div>
      </div>
    </section>
  );
}

function InterfaceIllustration({ agent, active }: { agent: boolean; active?: number }) {
  const focus = "#abc2ff";
  return (
    <svg viewBox="0 0 320 150" className="h-auto w-full" aria-hidden="true">
      <rect x="10" y="9" width="300" height="132" rx="11" fill="#f8faff" stroke="#a7b8dd" />
      <path d="M11 29h298" stroke="#a7b8dd" />
      <circle cx="24" cy="19" r="2.5" fill="#607bb7" />
      <circle cx="34" cy="19" r="2.5" fill="#7c93c5" />
      <circle cx="44" cy="19" r="2.5" fill="#97abd5" />
      {agent ? (
        <>
          <rect x="22" y="41" width="174" height="24" rx="5" fill={active === 0 ? focus : "#edeaff"} />
          <path d="M31 52h119" stroke="#7264ad" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2].map((index) => (
            <g key={index}>
              <rect x="22" y={71 + 19 * index} width="174" height="15" rx="4" fill={active === 1 ? focus : "#e8e3fa"} />
              <path d={`M32 ${78 + 19 * index}h${96 - index * 13}`} stroke="#7264ad" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
          <rect x="204" y="41" width="92" height="83" rx="6" fill={active === 2 ? focus : "#ddd8ef"} />
          <path d="M214 55h61m-61 15h45m-45 31h61" stroke="#7264ad" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="22" y="41" width="61" height="85" rx="6" fill={active === 2 ? focus : "#e8eefb"} />
          <path d="M30 54h34m-34 11h37m-37 11h28" stroke="#758dbe" strokeWidth="3" strokeLinecap="round" />
          <rect x="148" y="42" width="147" height="20" rx="5" fill="#dfe9ff" />
          <path d="M158 52h95" stroke="#718cc7" strokeWidth="3" strokeLinecap="round" />
          <rect x="94" y="67" width="157" height="33" rx="5" fill={active === 1 ? focus : "#e3eaf7"} />
          <path d="M105 78h122m-122 11h93" stroke="#758dbe" strokeWidth="3" strokeLinecap="round" />
          <rect x="94" y="106" width="201" height="20" rx="5" fill={active === 0 ? focus : "#e3eaf7"} />
          <path d="M105 116h99m77 0h4" stroke="#758dbe" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

const guides = [
  { title: "Walk through a chat interface", labels: ["Enter your prompt", "Work with the response", "Reopen the conversation"], tips: ["Enter a task with an audience and an output format in the prompt box.", "Read the draft. Look for copy and regenerate near the response.", "Use the sidebar or history control to reopen the conversation."], markers: [[63, 78], [48, 53], [17, 39]] },
  { title: "Walk through a lesson agent", labels: ["Send a lesson idea", "Edit the lesson blocks", "Refine from the side panel"], tips: ["Type a lesson idea in the chat and ask for specific sections.", "Review the outline and edit each lesson block directly.", "Ask for one change in the refinement panel, then check the updated block."], markers: [[36, 34], [36, 68], [79, 48]] },
];

function InterfaceGuide() {
  const [pins, setPins] = useState<(number | null)[]>([null, null]);
  const [video, setVideo] = useState<number | null>(null);
  return (
    <section className={padPanel}>
      <p className={`${eyebrow} text-brand`}>Field guide</p>
      <h3 className="mt-1 font-display text-xl font-bold">Chat thread or editable workspace?</h3>
      <p className="mb-4 mt-1 text-sm text-muted">Select a screenshot pin to see where common controls live. These reference mockups simplify real layouts, which can change.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {guides.map((guide, index) => (
          <figure key={guide.title} className="min-w-0 rounded-xl border border-line bg-paper p-3">
            <figcaption className="mb-2 font-display text-lg font-bold">{index === 0 ? "General chat" : "Structured lesson agent"}</figcaption>
            <div className="relative">
              <InterfaceIllustration agent={index === 1} active={pins[index] ?? undefined} />
              {guide.markers.map(([x, y], marker) => (
                <span key={guide.labels[marker]} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                  <Pin number={marker + 1} name={guide.labels[marker]} selected={pins[index] === marker} onClick={() => setPins((current) => current.map((item, key) => (key === index ? (item === marker ? null : marker) : item)))} />
                </span>
              ))}
            </div>
            <p aria-live="polite" className="my-2 min-h-11 text-sm text-muted">
              {pins[index] === null ? (index === 0 ? "Replies stay in a conversation thread." : "The chat creates a separate lesson you can edit.") : guide.tips[pins[index]!]}
            </p>
            <button className={secondary} aria-expanded={video === index} onClick={() => setVideo(video === index ? null : index)}>
              <Icon name={video === index ? "close" : "play"} size={17} /> {video === index ? "Close walkthrough" : "Open walkthrough"}
            </button>
          </figure>
        ))}
      </div>
      {video !== null && (
        <div className="mt-4">
          <p className="mb-2 text-sm text-muted">24-second captioned walkthrough placeholder using a simulated interface.</p>
          <Video key={video} title={guides[video].title} steps={guides[video].labels} tips={guides[video].tips} renderFrame={(frame) => <div className="w-60 max-w-full sm:w-72"><InterfaceIllustration agent={video === 1} active={frame} /></div>} />
        </div>
      )}
    </section>
  );
}

export function InterfaceLab({ badges, onEarn, onCourse }: { badges: number[]; onEarn: (index: number) => void; onCourse: () => void }) {
  const [agent, setAgent] = useState(false);
  return (
    <div className="space-y-5">
      <section className="relative isolate overflow-hidden rounded-[20px] border border-[#d5def4] bg-[linear-gradient(110deg,#eff4ff,#e8ecfc_72%,#e5e5f9)] p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-7 top-0 hidden h-full w-[43%] opacity-80 md:block"><HeroArt /></div>
        <div className="relative max-w-[660px] md:w-[69%]">
          <p className={`${eyebrow} flex items-center gap-2 text-brand`}><Icon name="flask" size={18} /> Onboarding module</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight sm:text-[43px]">{LAB_TITLE}</h1>
          <p className="mt-3 max-w-lg text-muted">Practice with four simulated tools before opening a real one. No account needed, and nothing you type is sent to an AI service.</p>
          <div className="mt-4 flex flex-wrap gap-2">{TOOL_NAMES.map((name, index) => <Badge key={name} name={name} earned={badges.includes(index)} />)}</div>
        </div>
      </section>
      <section className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-line bg-white p-4 shadow-[0_2px_5px_#20396605]" aria-label="Interface practice progress">
        <Tile icon="award" className="bg-emerald-50 text-success" />
        <div className="mr-auto">
          <h2 className="text-sm font-bold">Your practice badges</h2>
          <p role="status" className="text-sm text-muted">{badges.length === 4 ? "All four badges earned. Onboarding complete!" : `${badges.length} of 4 badges earned`}</p>
        </div>
        <div className="min-w-[min(100%,180px)] flex-1 sm:max-w-xs"><Bar value={badges.length * 25} name="Interface practice progress" /></div>
        {badges.length === 4 && <button className={secondary} onClick={onCourse}>Course overview <Icon name="arrow" size={16} /></button>}
      </section>
      <div className="flex flex-wrap gap-2" aria-label="Choose simulation">
        {["General AI chat", "Structured lesson agent"].map((name, index) => (
          <button key={name} type="button" aria-pressed={agent === (index === 1)} onClick={() => setAgent(index === 1)} className={agent === (index === 1) ? primary : secondary}>
            <Icon name={index === 0 ? "chat" : "layers"} size={17} />
            {name}
          </button>
        ))}
      </div>
      <section hidden={agent}>
        <div className="mb-3">
          <h2 className="font-display text-2xl font-bold tracking-tight">Compare general AI chat tools</h2>
          <p className="mt-1 text-sm text-muted">Send a prompt and explore all four numbered hotspots in each chat to earn its badge. Use fictional classroom details.</p>
        </div>
        <div className="grid items-stretch gap-3 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          {chatTools.map((tool, index) => <ChatSimulation key={tool.name} tool={tool} index={index} earned={badges.includes(index)} onEarn={onEarn} />)}
        </div>
        <div className="mt-5"><LabChallenge agent={false} /></div>
      </section>
      <section hidden={!agent}>
        <div className="mb-3">
          <h2 className="font-display text-2xl font-bold tracking-tight">Build a lesson in a structured agent</h2>
          <p className="mt-1 text-sm text-muted">Generate an outline, edit a block yourself, then apply a refinement to earn the agent badge.</p>
        </div>
        <AgentSimulation earned={badges.includes(3)} onEarn={onEarn} />
        <div className="mt-5"><LabChallenge agent /></div>
      </section>
      <InterfaceGuide />
    </div>
  );
}
