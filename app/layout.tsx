import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Issue Tracker — Full-Stack Demo",
  description:
    "A small Next.js issue tracker: typed REST API, real persistence, and CRUD UI. Built to demo shipping full-stack features fast.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
              <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-ink text-sm text-white">
                  IT
                </span>
                Issue Tracker
              </Link>
              <span className="text-sm text-subtle">Feature &amp; Bug Tracker</span>
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
