"use client";

import { useEffect, useId, useState } from "react";
import { bookingChoices as choices, bookingOpen } from "@/data/photography";

// HoneyBook gives each session type its own calendar, so this is the menu between them: choosing one shows that type's
// calendar here on the page.
// ?session=<slug> (from a session page's "Create with me!") opens that session's calendar straight away.
export function BookATime() {
  const [chosen, setChosen] = useState<string | null>(null);
  const id = useId();

  useEffect(() => {
    const session = new URLSearchParams(window.location.search).get("session");
    if (session && choices.some((choice) => choice.key === session)) setChosen(session);
  }, []);

  if (!bookingOpen) return null;
  const current = choices.find((choice) => choice.key === chosen);

  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Choose a session type" className="flex flex-wrap gap-2.5">
        {choices.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={chosen === key}
            aria-controls={`${id}-calendar`}
            onClick={() => setChosen(key)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 font-mono text-[0.72rem] tracking-[0.1em] ${chosen === key ? "border-wright bg-wright text-white" : "border-stone-400 hover:border-wright hover:text-wright dark:border-stone-600"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div id={`${id}-calendar`} aria-live="polite">
        {current ? (
          <div className="grid gap-3">
            <iframe
              key={current.key}
              src={current.href}
              title={`Book a time: ${current.label}`}
              loading="lazy"
              className="h-[880px] w-full border border-stone-300 bg-white dark:border-stone-700"
            />
            <p className="m-0 text-sm text-stone-600 dark:text-stone-400">
              Calendar not loading? <a href={current.href} target="_blank" rel="noopener" className="fiw-link">Open it in a new tab</a>.
            </p>
          </div>
        ) : (
          <p className="m-0 text-sm text-stone-600 dark:text-stone-400">Choose a session to see open dates.</p>
        )}
      </div>
    </div>
  );
}
