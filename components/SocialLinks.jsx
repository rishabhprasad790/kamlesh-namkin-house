import { shop } from "@/lib/catalog";

/* Facebook / YouTube / Instagram — used in the footer and on the contact page. */
const ICONS = {
  facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.2-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.3-.1-2.6 0-4.3 1.6-4.3 4.4v2.2H7.3v3.2h2.8V21h3.3z"
      />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="2"
        y="5"
        width="20"
        height="14"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M10 8.8l5.4 3.2L10 15.2z" fill="currentColor" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.3" fill="currentColor" />
    </svg>
  ),
};

const LABELS = {
  facebook: "Kamlesh Namkin House on Facebook",
  youtube: "Kamlesh Namkin House on YouTube",
  instagram: "Kamlesh Namkin House on Instagram",
};

export default function SocialLinks({ className = "social" }) {
  const links = Object.entries(shop.social || {}).filter(([, url]) => url);
  if (!links.length) return null;

  return (
    <div className={className}>
      {links.map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener" aria-label={LABELS[name] || name}>
          {ICONS[name]}
        </a>
      ))}
    </div>
  );
}
