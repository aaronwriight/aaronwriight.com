"use client";

import { useId, useState } from "react";

type Placard = "inference" | "regulation" | "coordination";
type Trail = {
  title: string;
  placard: Placard;
  relation: readonly [string, string, string];
  gloss: string;
  question: string;
  body: React.ReactNode;
};

// The icons from the embodied-placards handoff, on a 24-unit grid. Dots are selves: an arrow landing on a dot
// (information from the other arriving in the self), the reload circle around a dot (the self acting on itself), and a
// double arrow between two dots (mutual influence). Decorative: the placard's text carries the meaning.
const icons: Record<Placard, React.ReactNode> = {
  inference: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v12" /><path d="m7 9 5 5 5-5" /><circle cx="12" cy="20" r="2" fill="currentColor" stroke="none" />
    </svg>
  ),
  regulation: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  ),
  coordination: (
    <svg viewBox="0 0 36 24" aria-hidden="true">
      <circle cx="4" cy="12" r="2" fill="currentColor" stroke="none" /><circle cx="32" cy="12" r="2" fill="currentColor" stroke="none" />
      <path d="M9.5 12h17" /><path d="m13.5 8-4 4 4 4" /><path d="m22.5 8 4 4-4 4" />
    </svg>
  ),
};

// The three research trails as tabs: each tab is its embodied-conversation placard (.placard in globals.css), three
// across, stacked on phones. Below, the chosen trail's question between two rules in its placard's hue, like the
// central question's above, then its paragraph.
// Every panel is in the page, hidden until chosen.
export function ResearchTrailTabs({ trails }: { trails: Trail[] }) {
  const [chosen, setChosen] = useState(0);
  const id = useId();

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (chosen + step + trails.length) % trails.length;
    setChosen(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div className="my-9">
      <div role="tablist" aria-label="Research trails" onKeyDown={onKeyDown} className="placards not-prose">
        {trails.map((trail, index) => {
          const [from, arrow, to] = trail.relation;
          return (
            <button
              key={trail.title}
              id={`${id}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={index === chosen}
              aria-controls={`${id}-panel-${index}`}
              tabIndex={index === chosen ? 0 : -1}
              onClick={() => setChosen(index)}
              className={`placard placard--${trail.placard}`}
            >
              {icons[trail.placard]}
              <span className="placard-name">{trail.title}</span>
              <span className="placard-rel">{from} <b>{arrow}</b> {to}</span>
              <span className="placard-rule" aria-hidden="true" />
              <span className="placard-gloss">{trail.gloss}</span>
            </button>
          );
        })}
      </div>

      {trails.map((trail, index) => (
        <div
          key={trail.title}
          id={`${id}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== chosen}
          className={`research-panel placard--${trail.placard}`}
        >
          <p className="rule-label rule-label--hue not-prose">Research question</p>
          <p className="research-panel-question not-prose">{trail.question}</p>
          <span className="research-rule research-rule--hue" aria-hidden="true" />
          {trail.body}
        </div>
      ))}
    </div>
  );
}
