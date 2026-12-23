import { ThemePicker } from "@/components/dino-runner/theme-picker";
import DinoGame from "@/components/dino-runner/dino-game";

export default function Home() {
  return (
    <div className="bg-background text-foreground flex min-h-full flex-1 flex-col font-sans">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <h1 className="text-xl font-semibold">Dino online</h1>
        <div className="flex items-center gap-3">
          <ThemePicker />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4">
        <DinoGame />
      </main>
      <footer className="text-foreground/70 mx-auto w-full max-w-3xl px-4 py-3 text-center text-sm">
        Space or ↑ jump · hold for longer · ↓ duck · Esc pause · Space restart
      </footer>
    </div>
  );
}
