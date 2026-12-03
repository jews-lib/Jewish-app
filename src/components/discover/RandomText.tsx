"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dices, Shuffle } from "lucide-react";
import { SEEDS } from "@/lib/recommendations";
import { cn } from "@/lib/cn";

export function RandomText({ variant = "gold" }: { variant?: "gold" | "ghost" }) {
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);

  const open = () => {
    const seed = SEEDS[Math.floor(Math.random() * SEEDS.length)];
    setPicked(seed.title);
    router.push(`/read/${encodeURIComponent(seed.ref)}`);
  };

  return (
    <button
      type="button"
      onClick={open}
      className={cn(
        variant === "gold"
          ? "btn-gold"
          : "btn border border-background/20 px-4 py-2.5 text-background hover:bg-background/10"
      )}
      title={picked ? `Last: ${picked}` : "Open a random classic"}
    >
      <Shuffle className="h-4 w-4" />
      Surprise me
      <Dices className="h-4 w-4 opacity-70" />
    </button>
  );
}
