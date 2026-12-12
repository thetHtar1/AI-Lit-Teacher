import type { Metadata } from "next";
import { ProfileForm } from "@/components/profile-form";

export const metadata: Metadata = { title: "Your name" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-pine">Profile</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">Your name</h1>
      <p className="mt-3 text-base leading-7 text-ink-soft">
        There is no account. The name is saved in this browser and printed on the micro-credential after you finish
        the required scenarios.
      </p>
      <div className="card mt-6 p-5 sm:p-6">
        <ProfileForm />
      </div>
    </div>
  );
}
