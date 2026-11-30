import type { Metadata } from "next";
import { CreativeShell } from "@/components/site/site-content";
import { ProjectGroup } from "@/components/site/project-placard";

export const metadata: Metadata = {
  title: "projects | creative",
  description: "Journals, travel, and literature by Aaron Wright.",
  alternates: { canonical: "/creative/projects" },
};

const groups = [
  {
    id: "notes-and-travel",
    title: "notes & travel",
    description: "Scope for Imagination holds my journal entries; Venture keeps track of trips, trails, and places.",
    projects: [
      {
        category: "digital journal",
        title: "scope for imagination",
        subtitle: "photographs, reflections, life updates, and the occasional rant",
        href: "/scope-for-imagination",
        // The site's mark stands in until the journal has a mark of its own, set on white with room around it.
        photo: {
          src: "/images/projects/scope-for-imagination/placard.png",
          alt: "The site's mark: a cup of coffee seen from above, its surface a contour map that folds like a brain, framed by a viewfinder.",
          width: 1044,
          height: 957,
        },
      },
      {
        category: "travel",
        title: "venture",
        subtitle: "a field journal for peaks, parks, and places worth remembering",
        href: "/venture",
        // The globe is drawn on its own white ground, with a wider white margin than the still has, so the print does not crowd it.
        photo: {
          src: "/images/projects/venture/placard.png",
          alt: "A still of the Venture atlas globe, with visited countries highlighted in green.",
          width: 1251,
          height: 1251,
        },
      },
    ],
  },
  {
    id: "literature",
    title: "literature",
    description: "A longer writing project, still in progress.",
    projects: [
      {
        category: "literature",
        title: "sand dollar hunting",
        subtitle: "coming soon",
        // The drawing on white, cropped square around the sand dollar with room to breathe.
        photo: {
          src: "/images/projects/sand-dollar-hunting/placard.png",
          alt: "The sand dollar logo: a pencil drawing of a sand dollar.",
          width: 707,
          height: 707,
        },
      },
    ],
  },
];

export default function CreativeProjectsPage() {
  return (
    <CreativeShell title="projects">
      <div className="space-y-12">
        {groups.map((group) => <ProjectGroup key={group.id} {...group} />)}
      </div>
    </CreativeShell>
  );
}
