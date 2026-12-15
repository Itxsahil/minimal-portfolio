/**
 * Who this site is about, in one place. Structured data, the sitemap,
 * llms.txt and the RSS feed all read from here, so they never disagree.
 */

/** The canonical address. The www form matches metadataBase in app/layout.tsx. */
export const SITE_URL = 'https://www.sahilkhan.site';

export const PERSON = {
  name: 'Sahil Khan',
  /** Other names people may know me by. */
  alternateName: ['tometo', 'Itxsahil'],
  jobTitle: 'Full-Stack Developer',
  description:
    'Full-stack developer and writer from India. Builds for the web at smartfoodsafe, builds things he wishes existed at night, and writes about JavaScript, infrastructure, Linux and the occasional detour into how people think.',
  image: `${SITE_URL}/pfp.jpg`,
  country: 'IN',
  worksFor: { name: 'smartfoodsafe', url: 'https://smartfoodsafe.com/' },
  knowsAbout: [
    'JavaScript',
    'TypeScript',
    'Node.js',
    'React',
    'Next.js',
    'WebRTC',
    'Observability',
    'Docker',
    'Linux',
    'Hyprland'
  ]
};

/** Profiles elsewhere, so AI tools and search engines can tie them to this site. */
export const PROFILES = {
  github: 'https://github.com/itxsahil',
  x: 'https://x.com/sahilkhan_dev',
  linkedin: 'https://www.linkedin.com/in/sahil-khan-545b5b227/',
  peerlist: 'https://peerlist.io/itxsahil'
};

/** Descriptions come from the homepage. Fill in the empty ones in your own words. */
export const PROJECTS: { name: string; url: string; description?: string }[] = [
  { name: 'poteto', url: 'https://github.com/Itxsahil/poteto', description: 'A dynamic-island-style shell for Hyprland.' },
  { name: 'Next Router Express', url: 'https://github.com/Itxsahil/next-router-express', description: 'An npm package.' },
  { name: 'Disposal Mail', url: 'https://github.com/Itxsahil/Disposal-mail-smtp-http-ws' },
  { name: 'Deployer', url: 'https://github.com/Itxsahil/deployer' },
  { name: 'Orca', url: 'https://github.com/Itxsahil/orca', description: 'A remote orchestrator for Docker.' },
  { name: 'NovaInvoice', url: 'https://novainvoice.sahilkhan.site/', description: 'A free online invoice generator.' }
];
