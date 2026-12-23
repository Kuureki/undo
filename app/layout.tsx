import type { Metadata } from "next";
import { Geist, Geist_Mono, Lexend_Deca, Roboto_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const lexendDeca = Lexend_Deca({
  variable: "--font-lexend-deca",
  subsets: ["latin"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "did.undo.it",
  description:
    "A minimal endless runner: a text caret jumps over keycaps and ducks under flying ones, in endless or timed runs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${lexendDeca.variable} ${robotoMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head />
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
