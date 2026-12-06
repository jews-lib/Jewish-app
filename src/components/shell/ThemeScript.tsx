"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";

const themeScript = `(function(){try{var raw=localStorage.getItem("otzar:settings");var s=raw?JSON.parse(raw):{};var t=s.theme||"light";var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`;

/**
 * Applies the saved theme before the first paint.
 *
 * The script is inserted into the server HTML stream instead of being rendered
 * as a React node. That keeps it out of the hydration tree, so browser
 * extensions that inject their own scripts into <head> cannot shift React's
 * node matching and trigger a hydration mismatch.
 */
export function ThemeScript() {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;

    return (
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: themeScript }}
      />
    );
  });

  return null;
}
