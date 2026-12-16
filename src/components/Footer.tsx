import { FOOTER_LINKS } from "@/data/landing";
import { JobReadyLogo } from "@/components/Icons";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <a
              href="#home"
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <JobReadyLogo className="h-8 w-8" />
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Job<span className="text-blue-600">Ready</span>
              </span>
            </a>
            <p className="mt-2.5 text-sm font-medium text-slate-600">
              Your Career. Your Skills. Your Future.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; 2026 JobReady. All rights reserved.</p>
          <p>
            Built for B.Tech students, BSc Computer Science students &amp;
            fresh graduates.
          </p>
        </div>
      </div>
    </footer>
  );
}
