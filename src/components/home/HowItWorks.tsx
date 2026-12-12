import { SectionHeading } from "@/components/home/SectionHeading";
import { HOW_IT_WORKS_STEPS } from "@/constants/home";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b bg-muted/30 py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="How ForCareBook works"
          subtitle="From finding a verified specialist to checking in at the clinic."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.title} className="rounded-xl border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-[var(--color-brand-50)] text-[var(--color-brand-700)]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    Step {index + 1}
                  </span>
                </div>
                <p className="mt-4 font-medium">{step.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
