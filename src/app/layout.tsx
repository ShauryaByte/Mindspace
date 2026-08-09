import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MINDSPACE — Interactive Platform',
  description:
    'A modular interactive platform focused on curiosity, investigation, reasoning, and self-discovery.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeScript = `
    try {
      var theme = localStorage.getItem('the-lab-theme');
      var validThemes = ['obsidian', 'cyberpunk', 'nebula', 'aurora', 'solaris', 'neon-noir', 'arctic', 'monokai', 'terminal', 'quantum'];
      document.documentElement.dataset.theme = validThemes.indexOf(theme) === -1 ? 'obsidian' : theme;
    } catch {
      document.documentElement.dataset.theme = 'obsidian';
    }
  `;

  return (
    <html lang="en" data-theme="obsidian" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
