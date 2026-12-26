import { FEATURES, type AccentTone } from "@/data/landing";
import { CheckCircleIcon, FeatureIcon } from "@/components/Icons";

function getAccentClasses(accent: AccentTone): {
  iconBox: string;
  checkIcon: string;
  topBar: string;
} {
  if (accent === "purple") {
    return {
      iconBox: "bg-purple-50 text-purple-600 border-purple-100",
      checkIcon: "text-purple-600",
      topBar: "from-purple-600 to-blue-600",
    };
  }
  return {
    iconBox: "bg-blue-50 text-blue-600 border-blue-100",
    checkIcon: "text-blue-600",
    topBar: "from-blue-600 to-purple-600",
  };
}

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-t border-slate-100 bg-slate-50/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Platform Features
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            A Comprehensive Career Preparation Platform
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Move from classroom learning to placement readiness with free-tier
            AI guidance, transparent rule-based analyzers, and local workspace
            tools tailored for technical students and fresh graduates.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {FEATURES.map((feature) => {
            const styles = getAccentClasses(feature.accent);
            return (
              <article
                key={feature.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 sm:p-7"
              >
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${styles.topBar}`}
                />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${styles.iconBox}`}
                    >
                      <FeatureIcon name={feature.icon} className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {feature.modeLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {feature.description}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                  {feature.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircleIcon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${styles.checkIcon}`}
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
