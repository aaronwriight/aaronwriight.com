import type { Metadata } from "next";
import Link from "next/link";
import { ResearchTrailTabs } from "@/components/science/research-trail-tabs";
import { TimelineSlider, type Moment } from "@/components/science/timeline-slider";
import { ScienceShell, TopicDetails } from "@/components/science/science-content";
import { centralQuestion, researchFocus, researchSources, researchTrails } from "@/data/science";

export const metadata: Metadata = {
  title: "science about",
  description: "Research interests and academic background for Aaron Wright",
};

// Trial: the three research trails as tabs, each tab its embodied-conversation placard. false puts back the fold-out list.
const researchTrailsAsTabs = true;

// The central question's three verbs, each underlined in its trail's placard hue.
const verbPlacards: Record<string, string> = { infer: "inference", regulate: "regulation", coordinate: "coordination" };

// What each trail is about, in the order of researchTrails (src/data/science.ts).
const trailBodies = [
  <>
    <p>
      Listeners read a partner from far more than words: prosody, timing, and context all carry information about how someone is
      doing, and the listener&apos;s own body may color that reading. Learning about other people is hard to model for just these
      reasons, uncertain signals and layered stakes, which makes it a strong test of computational accounts of cognition (
      <Link href={researchSources.feldmanhall2021.href}>{researchSources.feldmanhall2021.label}</Link>). I ask whether the body
      colors that reading, and how: by shifting a listener&apos;s
      internal state and testing whether it acts like a prior that pulls their inferences toward it, or changes how much they trust
      their partner&apos;s cues.
    </p>
  </>,
  <>
    <p>
      Talking is bodily work (every turn reshapes breathing), and conversations make demands people can see coming: taking the
      floor, fielding a hard question. I ask whether bodily regulation runs ahead of those moments rather than only reacting to
      them, and whether some conversational moves (a change of topic, a pause, a laugh) are themselves regulation, preceded by a
      shift in internal state and followed by a return toward baseline.
    </p>
  </>,
  <>
    <p>
      Conversation partners drift in and out of alignment across many timescales, and the structure of that drift (pink noise in
      the path of what they talk about) predicts how much they enjoy a conversation and feel connected (
      <Link href={researchSources.onell2026.href}>{researchSources.onell2026.label}</Link>). I ask whether partners&apos;
      internal states couple the same way, and whether that structure, rather than simple synchrony, tracks enjoyment and connection: evidence
      that a conversation is more than two independent speakers.
    </p>
  </>,
];

// Trial: the timeline as a sideways row of dated boxes, oldest on the left, drifting slowly like the creative page's
// albums (src/components/science/timeline-slider.tsx). false puts back the vertical list, newest at the top.
const timelineAsSlider = true;

// Trial, for the sideways timeline: work that ran alongside an entry as a smaller box of its own on the line, just after
// it. false keeps it inside its entry's box, under a thin rule.
const alongsideApart = true;

// The timeline, oldest first. Work that ran alongside an entry sits with it.
const moments: Moment[] = [
  {
    date: "2020 – 2024",
    body: (
      <>
        I received my B.S. from Gordon College, where <Link href="https://www.gordon.edu/susanbobb">Dr. Susan Bobb</Link> transformed
        my distinct appreciations for linguistic structure and the human mind into a unified love of language in the bilingual brain.{" "}
        <Link href="https://www.gordon.edu/peteriltis">Dr. Peter Iltis</Link> also fostered these passions by taking me on as a research assistant
        working with real-time MRI and acoustic data from brass instrumentalists.
      </>
    ),
    alongside: [
      {
        date: "2023 – 2024",
        body: (
          <>
            During my undergraduate years, I also worked as a neuropsychology research assistant at the{" "}
            <Link href="https://www.bumc.bu.edu/fhs-bap/">Framingham Heart Study Brain Aging Program</Link>. Guidance from{" "}
            <Link href="https://heartbrain.hms.harvard.edu/people/julie-joyce-bs">Julie Joyce</Link> and{" "}
            <Link href="https://psychology.ku.edu/people/emma-muller">Emma Muller</Link> revealed to me the joy and importance of doing science
            with and for one&apos;s community.
          </>
        ),
      },
    ],
  },
  {
    date: "2024 – 2026",
    body: (
      <>
        Just beforehand, I spent time &quot;<em>discovering how minds and brains create language</em>&quot; as a{" "}
        <Link href="https://bcs.mit.edu/postbac1">post-baccalaureate research assistant</Link> in{" "}
        <Link href="https://www.evlab.mit.edu/about-ev">Evelina Fedorenko&apos;s</Link> language lab at MIT. Here I&apos;ve worked with{" "}
        <Link href="https://a-wolna.github.io">Agata Wolna</Link>, using fMRI and other techniques to explore the neural signatures of language
        processing, including the broader language network and how monolinguals and bilinguals differ in production and comprehension.
      </>
    ),
    alongside: [
      {
        date: "2025",
        body: (
          <>
            Simultaneously, I began collaborating with <Link href="https://yiyangteoh.com">Yi Yang Teoh</Link> in{" "}
            <Link href="https://www.feldmanhalllab.com">Oriel FeldmanHall&apos;s lab</Link> at Brown, thinking about individual differences in emotion
            semantics and their implications for behavioral wellbeing and decision making.
          </>
        ),
      },
    ],
  },
  {
    date: "2026",
    body: (
      <>
        More recently, I spent a semester learning EEG in the{" "}
        <Link href="https://fpetzschner.com/lab/">Psychiatry, Embodiment and Computation (PEAC) Lab</Link>, within the Department of{" "}
        <Link href="https://copsy.brown.edu">Cognitive and Psychological Sciences (CoPsy)</Link> and{" "}
        <Link href="https://carney.brown.edu">Carney Institute for Brain Science</Link> at Brown, working with{" "}
        <Link href="https://fpetzschner.com/about/">Frederike Petzschner</Link> and her team to study embodied intelligence –– how brain-body
        interactions shape learning, emotion, and psychiatric vulnerability –– using computational modeling, neuroimaging (EEG, fMRI), and
        behavioral methods.
      </>
    ),
    alongside: [
      {
        date: "",
        body: (
          <>
            I also continued working with Oriel&apos;s group, extending our work to consider how individuals&apos; affective experiences
            unfold over time.
          </>
        ),
      },
    ],
  },
  {
    date: "Present",
    body: <>Currently, I&apos;m pursuing these questions as an independent research scientist.</>,
  },
];

function TimelineEntry({ date, secondary = false, children }: {
  date: string;
  secondary?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className={`timeline-entry${secondary ? " timeline-entry--side" : ""}`}>
      <span className={`timeline-date${date === "Present" ? " timeline-date--now" : ""}`}>{date}</span>
      {/* A secondary entry (alongside the one above) is set in by the same step as the research trails, its rule inside
          the text column rather than on its edge. */}
      <div className={`min-w-0 ${secondary ? "ml-5 border-l border-stone-200 pl-4 dark:border-stone-700" : ""}`}>
        {children}
      </div>
    </li>
  );
}

export default function CognitiveScienceAboutPage() {
  return (
    <ScienceShell title="about">
      <p>Hi, I&apos;m Aaron! :)</p>
      <p>
        I&apos;m a cognitive scientist with a passion for studying embodied conversation, in all of its facets. I&apos;m fascinated with
        what happens in our minds and bodies when we talk with each other, and how these processes lead two people to end up making
        meaning together. I arrived at these interests through various experiences –– from studying psychology and linguistics during my
        undergrad and traveling internationally to explore and learn from other cultures, to leading wilderness backpacking expeditions
        and running a full-time photography business. I&apos;ve loved finding where these threads relate (in one way or another) in the
        wild, and have enjoyed carving out a more intentional pursuit of them in my professional life –– first studying language in the
        brain (@ MIT), and then further understanding how the brain and body shape each other (@ Brown). These days I&apos;m pursuing
        these questions on my own, and the overview below is where they stand.
      </p>
      <p>
        All in all, I&apos;m creative, but I try to be empirical too, lol. When I&apos;m not doing science, I&apos;m usually behind a
        camera, out on a trail, writing, or enjoying coffee with my close ones. You can find more of that side of me on the{" "}
        <Link href="/creative">creative</Link> and <Link href="/frame-it-wright-photography">photography</Link> pages. And of course, if any
        of this resonates with you, I&apos;d love to <Link href="/contact">hear from you</Link>!
      </p>

      {/* The page in three parts: a personal note (above), the research overview, then the timeline. Both sections are
          open, not fold-outs. */}
      <section id="research-overview" aria-labelledby="research-overview-title" className="scroll-mt-6">
        <h2 id="research-overview-title">Research overview</h2>
          {/* The program and its line, the two paragraphs that frame it, then the central question, centred as the heading of
              the three trails below it, its three verbs underlined in their placards' hues. */}
          <div className="not-prose my-8 grid justify-items-center gap-2.5 text-center">
            <p className="research-program m-0">{researchFocus.title}</p>
            <p className="research-program-line m-0">{researchFocus.line.charAt(0).toUpperCase() + researchFocus.line.slice(1)}.</p>
          </div>

          <p>
            Conversation is an embodied process: something we do with our whole selves, not only with words. Like social
            interaction more broadly, it is inherently embodied, multi-level, and multi-person (
            <Link href={researchSources.lettieri2026.href}>{researchSources.lettieri2026.label}</Link>), and dynamic rather than a simple exchange
            of linguistic information: people continuously interpret one another, monitor their own internal
            states (e.g., emotional state, including valence and arousal; physiological state, including heart rate and breathing), adapt their
            behavior, and coordinate with their partners.
          </p>

          <p>
            A conversation, in this view, is one coupled system rather than two speakers taking turns. Each person infers internal states from
            the signals reaching them, regulates those states through action, and forecasts how they will change: a sensory–control loop (
            <Link href={researchSources.petzschner2021.href}>{researchSources.petzschner2021.label}</Link>). In conversation, one person&apos;s
            words, prosody, and timing are the other&apos;s input, so the two loops close through each other. That makes conversation the kind of
            dynamic, behaviorally engaged setting the study of interoception now needs to move from description to mechanism (
            <Link href={researchSources.avidan2026.href}>{researchSources.avidan2026.label}</Link>).
          </p>

          <div className="research-central not-prose">
            <p className="rule-label">Central question</p>
            <p className="research-central-question">
              {centralQuestion.split(/\b(infer|regulate|coordinate)\b/).map((part, index) =>
                index % 2 === 1 ? <span key={index} className={`research-verb placard--${verbPlacards[part]}`}>{part}</span> : part,
              )}
            </p>
            <span className="research-rule" aria-hidden="true" />
          </div>

          {researchTrailsAsTabs ? (
            <ResearchTrailTabs trails={researchTrails.map((trail, index) => ({ ...trail, body: trailBodies[index] }))} />
          ) : (
            <ul className="research-trails">
              {researchTrails.map((trail, index) => (
                <li key={trail.title}>
                  <TopicDetails title={trail.title} question={trail.question} large>
                    {trailBodies[index]}
                  </TopicDetails>
                </li>
              ))}
            </ul>
          )}

      </section>

      <section id="timeline" aria-labelledby="timeline-title" className="scroll-mt-6">
        <h2 id="timeline-title">Timeline</h2>
          <p>
            I&apos;ve been privileged to work with and learn from several wonderful scholars, and my scientific lens is as much a product of their
            wisdom and prompting as it is formed around my own desire to mentor future scholars.
          </p>
          {timelineAsSlider ? (
            <TimelineSlider moments={moments} alongsideApart={alongsideApart} />
          ) : (
            <ul role="list" className="timeline not-prose">
              {[...moments].reverse().flatMap((moment) => [
                <TimelineEntry key={moment.date} date={moment.date}>{moment.body}</TimelineEntry>,
                ...(moment.alongside ?? []).map((side, index) => (
                  <TimelineEntry key={`${moment.date}-${index}`} date={side.date} secondary>{side.body}</TimelineEntry>
                )),
              ])}
            </ul>
          )}
      </section>
    </ScienceShell>
  );
}
