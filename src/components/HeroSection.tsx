import Link from "next/link";
import { STUDENT_TRACKS } from "@/data/landing";
import { ArrowRightIcon, SparklesIcon } from "@/components/Icons";
import { DashboardPreview } from "@/components/DashboardPreview";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      {/* Subtle decorative background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.09),_rgba(124,58,237,0.05)_45%,_transparent_75%)]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 sm:text-sm">
            <SparklesIcon className="h-4 w-4 text-purple-600" />
            <span>Your Career. Your Skills. Your Future.</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Build Your Skills.{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Get Career Ready.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            JobReady is an AI-powered career development platform built to help
            students strengthen their resumes, discover clear career paths,
            close skill gaps, and step into placements with confidence. Designed
            for B.Tech students, BSc Computer Science students and fresh
            graduates.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/workspace"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-auto sm:text-base"
            >
              Get Started
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-auto sm:text-base"
            >
              Explore Features
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-500">
              Designed for:
            </span>
            {STUDENT_TRACKS.map((track) => (
              <span
                key={track}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {track}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-14 sm:mt-16">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}
