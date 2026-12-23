import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "did.undo.it",
  description:
    "A minimal endless runner: a text caret jumps over keycaps and ducks under flying ones, in endless or timed runs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head />
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
