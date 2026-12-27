import type { ReactNode } from "react";
import "./compiled.css";

const FIRST_PAINT_SCRIPT = `(function(){try{var css=localStorage.getItem('did.firstPaintThemeCss');if(css){var s=document.createElement('style');s.id='first-paint-theme';s.textContent=css;document.head.appendChild(s);}var raw=localStorage.getItem('did.caretrun.cfg');if(raw){var parsed=JSON.parse(raw);if(parsed&&typeof parsed.theme==='string'){document.documentElement.dataset.theme=parsed.theme;}}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <title>caretrun · did.undo.it</title>
      <meta
        name="description"
        content="A minimal endless runner: a text caret jumps over keycaps and ducks under flying ones, in endless or timed runs."
      />
      <meta name="theme-color" content="#1c1c1c" />
      <link rel="icon" href="/favicon.ico" sizes="any" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="icon" href="/favicon-16.png" type="image/png" sizes="16x16" />
      <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
      <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />
      <link rel="apple-touch-icon" href="/icon-192.png" />
      <link rel="manifest" href="/manifest.webmanifest" />
      <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
      {children}
    </>
  );
}
