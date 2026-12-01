import Link from "next/link";

// A link that opens in a new tab. On its own (not in science-content.tsx) so client components can use it without
// pulling in the page shells and their server-only menu.
export function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  );
}
