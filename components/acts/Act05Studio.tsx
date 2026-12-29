import { profile } from "@/content/profile";
import { methodSteps } from "@/content/method";
import { timeline } from "@/content/timeline";
import { Reveal } from "@/components/primitives/Reveal";

const stats = [
  { figure: "10,340", label: "Community downloads" },
  { figure: "4,458", label: "npm downloads" },
  { figure: "3", label: "Shipped tools maintained" },
  { figure: "100%", label: "Ownership from DB to motion" },
];

export function Act05Studio() {
  return (
    <section
      id="studio"
      className="relative min-h-[100svh] w-full py-24 sm:py-32 md:py-40 bg-paper text-ink overflow-hidden"
      aria-label="Act 05: The Studio"
    >
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-6 md:px-12 flex flex-col gap-20 md:gap-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <Reveal as="h2" mode="lines" className="lg:col-span-7 display-xl text-ink">
            How work <em>gets done.</em>
          </Reveal>
          <Reveal as="p" delay={0.12} className="lg:col-span-5 body-editorial">
            {profile.positioning}
          </Reveal>
        </div>

        <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-8">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse justify-end gap-3 pt-5 border-t border-hairline-strong"
            >
              <dt className="meta-label">{stat.label}</dt>
              <Reveal as="dd" mode="lines" delay={idx * 0.08} className="numeral text-ink">
                {stat.figure}
              </Reveal>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-8">
          <h3 className="display-lg text-ink">Method</h3>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {methodSteps.map((step, idx) => (
              <Reveal
                as="li"
                key={step.step}
                delay={idx * 0.07}
                className="flex flex-col gap-3 pt-5 border-t border-hairline-strong"
              >
                <span className="display-md text-muted tabular-nums" aria-hidden="true">
                  {step.step}
                </span>
                <h4 className="display-md text-ink">{step.title}</h4>
                <p className="body-sm">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-6">
          <h3 className="display-lg text-ink">Timeline</h3>
          <div className="divide-y divide-hairline-strong border-y border-hairline-strong">
            {timeline.map((entry) => (
              <div key={entry.title} className="group py-6 sm:py-8">
                <Reveal className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline">
                  <span className="md:col-span-3 meta-label text-ink-soft">{entry.years}</span>
                  <h4 className="md:col-span-4 display-md text-ink transition-[translate] duration-[var(--dur-slow)] ease-[var(--ease-move)] group-hover:translate-x-2">
                    {entry.title}
                  </h4>
                  <p className="md:col-span-5 body-sm">{entry.body}</p>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
