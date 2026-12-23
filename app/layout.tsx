import type { Metadata } from "next";
import "./globals.css";

const FIRST_PAINT_SCRIPT = `(function(){try{var css=localStorage.getItem('did.firstPaintThemeCss');if(css){var s=document.createElement('style');s.id='first-paint-theme';s.textContent=css;document.head.appendChild(s);}var raw=localStorage.getItem('did.caretrun.cfg');if(raw){var parsed=JSON.parse(raw);if(parsed&&typeof parsed.theme==='string'){document.documentElement.dataset.theme=parsed.theme;}}}catch(e){}})();`;

export const metadata: Metadata = {
  title: "caretrun · did.undo.it",
  description:
    "A minimal endless runner: a text caret jumps over keycaps and ducks under flying ones, in endless or timed runs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="alduin" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
