"use client";

import { useState } from "react";
import { ProfileForm } from "@/components/profile-form";
import { useToolkit } from "@/lib/use-toolkit";

export function NameBanner() {
  const { state, ready } = useToolkit();
  const [confirmed, setConfirmed] = useState(false);

  if (!ready) return null;

  if (state.profile && confirmed) {
    return (
      <section className="rounded-3xl border border-pine/30 bg-white px-4 py-4 sm:px-5" aria-live="polite">
        <p className="text-sm text-ink">
          Saved on this device as <span className="font-semibold">{state.profile.displayName}</span>. Change it any
          time from your name in the header.
        </p>
      </section>
    );
  }

  if (state.profile) return null;

  return (
    <section className="rounded-3xl border border-line bg-white px-4 py-4 sm:px-5">
      <p className="text-sm text-ink-soft">
        Add your name when you want it on the micro-credential. It stays on this device, and you can keep going
        without it.
      </p>
      <div className="mt-3">
        <ProfileForm compact id="home-display-name" onSaved={() => setConfirmed(true)} />
      </div>
    </section>
  );
}
