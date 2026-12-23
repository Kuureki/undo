import { ThemePicker } from "@/components/dino-runner/theme-picker";
import DinoGame from "@/components/dino-runner/dino-game";

export default function Home() {
  return (
    <div className="bg-background flex flex-1 flex-col items-center justify-center font-sans">
      <header className="absolute top-4 right-4">
        <ThemePicker />
      </header>
      <main className="flex w-full flex-1 flex-col items-center justify-center">
        <DinoGame />
      </main>
    </div>
  );
}
