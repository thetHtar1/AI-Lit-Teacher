"use client";

import { FormEvent, useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import { useToolkit } from "@/lib/use-toolkit";

export function ProfileForm({
  compact = false,
  id = "display-name",
  onSaved,
}: {
  compact?: boolean;
  id?: string;
  onSaved?: () => void;
}) {
  const { state, ready, setDisplayName } = useToolkit();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (ready) setValue(state.profile?.displayName ?? "");
  }, [ready, state.profile?.displayName]);

  if (!ready) {
    return <div className={compact ? "h-12" : "h-28"} aria-hidden="true" />;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const ok = setDisplayName(value);
    if (!ok) {
      setSaved(false);
      setError("Add a name of at least one character.");
      return;
    }
    setError("");
    setSaved(true);
    onSaved?.();
  }

  return (
    <form
      onSubmit={onSubmit}
      className={compact ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" : "space-y-4"}
    >
      <div className="w-full sm:min-w-0 sm:flex-1">
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          Display name
        </label>
        {!compact ? (
          <p className="mt-1 text-sm text-ink-soft">
            Stored only in this browser. It appears on your progress page and on the micro-credential.
          </p>
        ) : null}
        <input
          id={id}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setSaved(false);
          }}
          maxLength={40}
          autoComplete="nickname"
          placeholder="How students or colleagues know you"
          className="field mt-2"
        />
      </div>
      <button type="submit" className="btn-primary">
        Save name
      </button>
      {error || saved ? (
        <p className={cx("text-sm", compact && "sm:basis-full", error ? "text-clay" : "text-pine")}>
          {error || "Saved on this device."}
        </p>
      ) : null}
    </form>
  );
}
