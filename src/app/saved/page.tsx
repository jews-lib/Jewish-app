import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SavedLibrary } from "@/components/saved/SavedLibrary";

export const metadata = {
  title: "Saved",
  description:
    "Your bookmarks, notes, highlights, and reading history — stored only in your browser.",
};

export default function SavedPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Your library · הספרייה שלך"
        title="Kept for you."
        heTitle="שמור אצלך"
        description="Bookmarks, notes, highlights, and the pages you have visited — a private reading room that lives only in this browser. No account, no cloud."
        actions={
          <>
            <Link href="/library" className="btn-ghost">
              <BookOpen className="h-4 w-4" />
              Browse the library
            </Link>
            <Link href="/discover" className="btn-primary">
              <Compass className="h-4 w-4" />
              Find something new
            </Link>
          </>
        }
      />
      <SavedLibrary />
    </div>
  );
}
