export function SampleBanner({ show, about }: { show: boolean; about?: string }) {
  if (!show && !about) return null;
  return (
    <div className="space-y-2">
      {show ? (
        <p className="rounded-2xl border border-gold/30 bg-white px-4 py-3 text-sm text-ink">
          <span className="font-semibold">Sample content.</span> These modules are placeholders so the
          toolkit runs before your courses are loaded. Replace{" "}
          <span className="font-mono text-[13px]">data/courses.json</span> and{" "}
          <span className="font-mono text-[13px]">data/scenarios.json</span> when you are ready.
        </p>
      ) : null}
      {about ? <p className="max-w-3xl text-sm text-ink-soft">{about}</p> : null}
    </div>
  );
}
