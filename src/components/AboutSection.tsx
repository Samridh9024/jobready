import { STUDENT_TRACKS } from "@/data/landing";
import { CheckCircleIcon, GraduationCapIcon } from "@/components/Icons";

const TRANSITION_PILLARS: readonly string[] = [
  "Translates academic coursework and mini-projects into clear resume achievements.",
  "Turns broad tech job descriptions into concrete, learnable skill checklists.",
  "Supports both technical depth and HR communication before campus or off-campus interviews.",
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-t border-slate-100 bg-slate-50/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              About JobReady
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Bridging the Gap Between College Learning and Your First Tech Role
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              Many capable students finish college with strong theoretical
              knowledge, yet still feel unsure about how to present their
              projects, which skills employers prioritize, or how to prepare for
              interviews.
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              JobReady is designed specifically to guide that transition. By
              bringing resume analysis, career exploration, skill-gap tracking,
              and interview practice into one structured space, students can
              build real confidence step by step before graduation.
            </p>

            <ul className="mt-6 space-y-3">
              {TRANSITION_PILLARS.map((pillar) => (
                <li
                  key={pillar}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base"
                >
                  <CheckCircleIcon className="mt-1 h-5 w-5 shrink-0 text-blue-600" />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-sm">
                <GraduationCapIcon className="h-6 w-6" />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Built for Early-Career Tech Learners
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Built for B.Tech students, BSc Computer Science students and
                fresh graduates. Whether you are in your second year exploring
                career options or preparing for placements, JobReady adapts to
                where you are starting from.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {STUDENT_TRACKS.map((track) => (
                  <span
                    key={track}
                    className="rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-800"
                  >
                    {track}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-purple-100 bg-purple-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
                  Our Guiding Promise
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  Your Career. Your Skills. Your Future.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
