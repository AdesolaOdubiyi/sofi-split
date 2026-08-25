import { Sparkles } from "lucide-react";

export function MemberBenefits() {
  return (
    <section className="bg-sofi-page px-4 pb-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="mb-5 text-[28px] font-bold tracking-tight text-sofi-ink sm:text-[32px]">
          SoFi Member benefits
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="flex overflow-hidden rounded-2xl border border-sofi-border/70 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-[12px] font-medium text-sofi-muted">
                  Member Benefits
                </p>
                <h3 className="mt-2 text-[18px] font-bold leading-snug text-sofi-ink">
                  Explore the premium benefits of SoFi Plus
                </h3>
              </div>
              <button
                type="button"
                className="mt-6 self-start text-[14px] font-semibold text-sofi-link hover:underline"
              >
                Explore my benefits
              </button>
            </div>
            <div className="flex w-[42%] items-center justify-center bg-gradient-to-br from-[#1a2744] to-[#2a1a5e] p-4">
              <div className="rounded-lg border border-white/20 bg-white/5 px-4 py-6 text-center text-white">
                <p className="text-[11px] font-semibold tracking-wide text-white/70">
                  SoFi
                </p>
                <p className="mt-1 flex items-center justify-center gap-1 text-[18px] font-bold tracking-wide">
                  <Sparkles className="h-3.5 w-3.5" />
                  PLUS
                </p>
              </div>
            </div>
          </article>

          <article className="flex overflow-hidden rounded-2xl border border-sofi-border/70 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-[12px] font-medium text-sofi-muted">
                  Member Benefits
                </p>
                <h3 className="mt-2 text-[18px] font-bold leading-snug text-sofi-ink">
                  Meet with a financial planner
                </h3>
              </div>
              <button
                type="button"
                className="mt-6 self-start text-[14px] font-semibold text-sofi-link hover:underline"
              >
                Meet with a financial planner
              </button>
            </div>
            <div
              className="w-[42%] bg-cover bg-center"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #c5d8e4 0%, #8fb4c9 45%, #5a7a8f 100%)",
              }}
              aria-hidden
            >
              <div className="flex h-full items-end justify-center p-4">
                <div className="flex gap-2">
                  <span className="h-16 w-10 rounded-t-full bg-[#4a6d82]/40" />
                  <span className="h-20 w-12 rounded-t-full bg-[#2c4a5c]/50" />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
