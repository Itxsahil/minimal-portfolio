import { TableOfContents } from '@/components/table-of-contents';

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
      <TableOfContents />
    </>
  );
}
