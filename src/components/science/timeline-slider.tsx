"use client";

import { useEffect, useRef, useState } from "react";
import { carouselDriftSpeed as driftSpeed } from "@/lib/carousel";

export type Moment = {
  date: string;
  body: React.ReactNode;
  // Work that ran alongside this one. An empty date shows no stamp.
  alongside?: { date: string; body: React.ReactNode }[];
};

type Blip = { date: string; body: React.ReactNode; side: boolean; alongside: Moment["alongside"] };

// How long the row rests on the oldest box before it starts. Its speed is the albums' too (src/lib/carousel.ts).
const restAtStart = 3500;

// The science about page's timeline, sideways: a line of dated boxes, oldest on the left and the present at the right.
// Like the creative page's albums, the row drifts on its own, forward only: after a rest on the oldest box it moves
// along to the present and stops there. It pauses while the pointer is over it, while it has focus, while a finger is on it, and for a few
// seconds after someone scrolls it themselves; it never moves for people who ask for reduced motion. It also scrolls by
// swipe, trackpad, the arrow keys once focused, or the two buttons. Boxes wholly in view are full strength; ones cut
// off at the edges fade, and so do the edges, so the row reads as running on. Without JavaScript it is a plain
// scrolling row with nothing faded.
//
// Work that ran alongside a moment sits in that moment's box under a thin rule, or, with alongsideApart, in a smaller
// box of its own on the line, just after it.
export function TimelineSlider({ moments, alongsideApart = false }: { moments: Moment[]; alongsideApart?: boolean }) {
  const track = useRef<HTMLOListElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState("");
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const held = useRef(false);
  const heldUntil = useRef(0);

  const blips: Blip[] = alongsideApart
    ? moments.flatMap((moment) => [
        { date: moment.date, body: moment.body, side: false, alongside: undefined },
        ...(moment.alongside ?? []).map((side) => ({ date: side.date, body: side.body, side: true, alongside: undefined })),
      ])
    : moments.map((moment) => ({ date: moment.date, body: moment.body, side: false, alongside: moment.alongside }));

  useEffect(() => {
    const el = track.current;
    if (!el) return;

    // Which boxes sit wholly inside the row (a few pixels' grace), and whether the row is at either end.
    const measure = () => {
      const row = el.getBoundingClientRect();
      const inside: number[] = [];
      el.querySelectorAll<HTMLElement>("[data-index]").forEach((box) => {
        const { left, right } = box.getBoundingClientRect();
        if (left >= row.left - 4 && right <= row.right + 4) inside.push(Number(box.dataset.index));
      });
      setShown(inside.join(" "));
      setAtStart(el.scrollLeft < 4);
      setAtEnd(el.scrollLeft + el.clientWidth > el.scrollWidth - 4);
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    setReady(true);

    // The drift. Fractional pixels add up in `position` (as the albums do), since a browser rounds scrollLeft.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let before = performance.now();
    let position = el.scrollLeft;
    let restingUntil = 0;
    let lastSet = -1;
    const drift = (now: number) => {
      const elapsed = Math.min(now - before, 50);
      before = now;
      const room = el.scrollWidth - el.clientWidth;
      // Someone else moved the row (a swipe, a button): carry on from where they left it.
      if (lastSet >= 0 && Math.abs(el.scrollLeft - lastSet) > 2) {
        position = el.scrollLeft;
        heldUntil.current = now + 4000;
      }
      if (!still.matches && room > 4 && !held.current && now > heldUntil.current && now > restingUntil) {
        // Forward only; at the present it stays put (someone scrolling back sets it going forward again).
        position = Math.min(position + elapsed * driftSpeed, room);
        el.scrollLeft = position;
        lastSet = el.scrollLeft;
      } else {
        lastSet = el.scrollLeft;
        position = el.scrollLeft;
      }
      frame = window.requestAnimationFrame(drift);
    };
    // Rest at the start before the first drift, so the oldest box is read first.
    restingUntil = performance.now() + restAtStart;
    frame = window.requestAnimationFrame(drift);

    return () => {
      window.cancelAnimationFrame(frame);
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  function hold(on: boolean) {
    held.current = on;
    if (!on) heldUntil.current = performance.now() + 1500;
  }

  function step(direction: 1 | -1) {
    const el = track.current;
    const first = el?.querySelector("li");
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heldUntil.current = performance.now() + 6000;
    el.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: still ? "auto" : "smooth" });
  }

  const inView = new Set(shown.split(" ").filter(Boolean).map(Number));
  return (
    <div
      className="timeline-slider not-prose"
      data-ready={ready || undefined}
      data-start={atStart || undefined}
      data-end={atEnd || undefined}
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocusCapture={() => hold(true)}
      onBlurCapture={() => hold(false)}
      onTouchStart={() => hold(true)}
      onTouchEnd={() => hold(false)}
    >
      <div className="timeline-controls">
        <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label="Earlier">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
        </button>
        <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label="Later">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
        </button>
      </div>
      <ol ref={track} className="timeline-track" tabIndex={0} aria-label="Timeline, oldest first">
        {blips.map((blip, index) => (
          <li
            key={index}
            data-index={index}
            className={`timeline-moment${blip.side ? " timeline-moment--side" : ""}${index === blips.length - 1 ? " timeline-moment--now" : ""}${inView.has(index) ? " is-shown" : ""}`}
          >
            <span className="timeline-dot" aria-hidden="true" />
            <div className="timeline-box">
              {blip.date && <p className="timeline-stamp">{blip.date}</p>}
              <div className="timeline-text">{blip.body}</div>
              {blip.alongside?.map((side, sideIndex) => (
                <div key={sideIndex} className="timeline-alongside">
                  {side.date && <p className="timeline-stamp">{side.date}</p>}
                  <div className="timeline-text">{side.body}</div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
