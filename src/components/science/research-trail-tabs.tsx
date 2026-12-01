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

// A gloss in two set lines, broken after its first "and" ("Interpreting and / intuiting others"). Side by side, the lines
// are kept as they are (.placard-gloss-line in globals.css), so a placard narrowing beside the one pointed at never
// rewraps its text; stacked, they run on as one line.
function glossLines(gloss: string): string[] {
  const at = gloss.indexOf(" and ");
  return at < 0 ? [gloss] : [gloss.slice(0, at + 4), gloss.slice(at + 5)];
}

// The three research trails as tabs: each tab is its embodied-conversation placard (.placard in globals.css), three
// across, stacked on phones. Below, the chosen trail's question between two plain rules (only the placards carry the hues), like the
// central question's above, then its paragraph.
// Every panel is in the page, hidden until chosen. Nothing is chosen at first: the page opens on three even placards,
// and choosing the open one again closes it.
export function ResearchTrailTabs({ trails }: { trails: Trail[] }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const id = useId();

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = chosen === null ? (step > 0 ? 0 : trails.length - 1) : (chosen + step + trails.length) % trails.length;
    setChosen(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div className="placards-wrap my-9">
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
              tabIndex={index === (chosen ?? 0) ? 0 : -1}
              onClick={() => setChosen(index === chosen ? null : index)}
              className={`placard placard--${trail.placard}`}
            >
              {icons[trail.placard]}
              <span className="placard-name">{trail.title}</span>
              <span className="placard-rel">{from} <b>{arrow}</b> {to}</span>
              <span className="placard-rule" aria-hidden="true" />
              <span className="placard-gloss">
                {glossLines(trail.gloss).map((line, index) => <span key={index} className="placard-gloss-line">{index ? " " : ""}{line}</span>)}
              </span>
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
          <p className="rule-label not-prose">Research question</p>
          <p className="research-panel-question not-prose">{trail.question}</p>
          <span className="research-rule" aria-hidden="true" />
          {trail.body}
        </div>
      ))}
    </div>
  );
}
