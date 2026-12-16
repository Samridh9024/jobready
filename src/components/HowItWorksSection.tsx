import { HOW_IT_WORKS_STEPS } from "@/data/landing";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-100 bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
            How It Works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Three Clear Steps to Become Placement Ready
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Instead of guessing what recruiters expect, follow a simple,
            structured workflow designed for students preparing for their first
            role.
          </p>
        </div>

        <ol className="relative mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {HOW_IT_WORKS_STEPS.map((item, index) => (
            <li
              key={item.stepNumber}
              className="relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/50 p-6 transition-all duration-200 hover:border-blue-200 hover:bg-white hover:shadow-md sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-sm font-bold text-white shadow-sm shadow-blue-600/20">
                    {item.stepNumber}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Step {index + 1} of {HOW_IT_WORKS_STEPS.length}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-200/70 pt-4">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {item.outcome}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
