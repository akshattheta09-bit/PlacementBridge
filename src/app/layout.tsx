import './globals.css';
import './experience.css';
import './bulletin.css';
import './theme.css';
import './portal.css';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PlacementBridge',
  description:
    'A source-attributed placement bulletin for students and placement teams.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{const t=localStorage.getItem('placementbridge.theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
