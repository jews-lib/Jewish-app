import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="64" height="64" rx="16" fill="currentColor" className="text-ink" />
      <path
        d="M14 18c6-2 12-1 18 3v27c-6-4-12-5-18-3V18Z"
        fill="#f7f2e8"
      />
      <path
        d="M50 18c-6-2-12-1-18 3v27c6-4 12-5 18-3V18Z"
        fill="#f7f2e8"
      />
      <path d="M32 21v27" stroke="#a07c42" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M20 26c3-.6 6 .2 9 2M20 32c3-.6 6 .2 9 2M20 38c3-.6 6 .2 9 2M44 26c-3-.6-6 .2-9 2M44 32c-3-.6-6 .2-9 2M44 38c-3-.6-6 .2-9 2"
        stroke="#a07c42"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity=".8"
      />
      <circle cx="32" cy="12" r="2" fill="#a07c42" />
    </svg>
  );
}
