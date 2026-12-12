import { cx } from "@/lib/cx";

export function ProseBlock({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className={cx("space-y-3 text-sm leading-6 text-ink", className)}>
      {blocks.map((block, index) => (
        <p key={index} className="whitespace-pre-wrap">
          {block}
        </p>
      ))}
    </div>
  );
}
