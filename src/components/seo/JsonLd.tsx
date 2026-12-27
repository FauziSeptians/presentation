import { SITE_URL } from '@/constants/site';
import type { PortfolioContact, PortfolioProfile } from '@/lib/queries/portfolio';

export function JsonLd({
  profile,
  contact,
}: {
  profile: PortfolioProfile;
  contact: PortfolioContact;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: profile.tagline,
    url: SITE_URL,
    image: profile.photoUrl,
    email: `mailto:${contact.email}`,
    sameAs: [contact.github, contact.linkedin, contact.instagram].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
