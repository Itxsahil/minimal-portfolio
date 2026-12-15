import './globals.css';
import type { Metadata } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import { ContactButton } from '@/components/form-toggle';
import { Oneko } from '@/components/oneko';
import { Analytics } from '@vercel/analytics/next';
import { SiteJsonLd } from '@/components/json-ld';
export const metadata: Metadata = {
  title: "Sahil Khan – Full-Stack Developer & Technical Writer",
  description:
    "Explore the portfolio of Sahil Khan, a passionate Full-Stack Developer and Technical Writer. Showcasing web development projects, insightful blog posts, and creative problem solving with modern tech stacks.",
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [{ url: '/feed.xml', title: "Sahil Khan's writings" }],
    },
  },
  authors: [{ name: 'Sahil Khan', url: 'https://www.sahilkhan.site' }],
  creator: 'Sahil Khan',
  openGraph: {
    type: 'website',
    title: "Sahil Khan – Full-Stack Developer & Technical Writer",
    description:
      "Full-Stack Developer & Technical Writer. Showcasing web development projects, insightful blog posts, and creative problem solving with modern tech stacks.",
    url: "https://www.sahilkhan.site",
    siteName: "Sahil Khan's portfolio",
    images: [
      {
        url: '/og/home.png',
        width: 2400,
        height: 1260,
        alt: 'Sahil Khan — Engineer & Writer',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sahil Khan – Full-Stack Developer & Technical Writer",
    description:
      "Full-Stack Developer & Technical Writer. Showcasing web development projects, insightful blog posts, and creative problem solving with modern tech stacks.",
    images: ['/og/home.png'],
    site: "@sahilkhan_dev",
    creator: "@sahilkhan_dev",
  },
  metadataBase: new URL("https://www.sahilkhan.site"),
};
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-ibm-plex-sans",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
});
export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexSans.className} ${plexSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <div className="min-h-dvh overflow-x-clip flex flex-col justify-between pt-0 md:pt-8 p-8 dark:bg-neutral-900 bg-white text-gray-900 dark:text-zinc-200">
          
          <main className="max-w-2xl mx-auto my-auto w-full space-y-6">
            {children}
          </main>
          <Footer />
        </div>
        <SiteJsonLd />
        <Oneko />
        <Analytics />
        <ContactButton/>
      </body>
    </html>
  );
}

function Footer() {
  const links = [
    { name: 'x/twitter', url: '/x' },
    { name: 'peerlist', url: '/pl' },
    { name: 'github', url: '/github' },
    { name: 'linkedin', url: '/ln' }
  ];

  return (
    // Bottom margin keeps the links clear of the contact pill at the end of the page.
    <footer className="mt-12 mb-16 text-center">
      <div className="flex justify-center space-x-4 tracking-tight">
        {links.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 dark:text-gray-500 hover:text-blue-500 transition-colors duration-200"
          >
            {link.name}
          </a>
        ))}
      </div>
    </footer>
  );
}
