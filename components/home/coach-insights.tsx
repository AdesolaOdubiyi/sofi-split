export function CoachInsights() {
  return (
    <section className="bg-sofi-page px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-[28px] font-bold tracking-tight text-sofi-ink sm:text-[32px]">
            Coach insights
          </h2>
          <button
            type="button"
            className="mb-1 text-[14px] font-semibold text-sofi-link hover:underline"
          >
            View dashboard &gt;
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Spending */}
          <article className="rounded-2xl border border-sofi-border/70 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="mb-3 flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-sofi-muted">
                Spending
              </span>
              <span className="rounded-full bg-[#f0f0f0] px-2 py-0.5 text-[11px] font-semibold text-sofi-muted">
                +25 pts
              </span>
            </div>
            <p className="text-[15px] font-bold leading-snug text-sofi-ink">
              Track spending to save more and spend smarter
            </p>
            <button
              type="button"
              className="mt-3 text-[14px] font-semibold text-sofi-link hover:underline"
            >
              Link account
            </button>
            <div className="mt-5 border-t border-dashed border-sofi-border pt-4">
              <svg
                viewBox="0 0 280 56"
                className="h-14 w-full text-sofi-border"
                aria-hidden
              >
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  points="0,40 40,32 80,36 120,22 160,28 200,14 240,20 280,10"
                />
              </svg>
            </div>
          </article>

          {/* Net Worth */}
          <article className="rounded-2xl border border-sofi-border/70 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-sofi-muted">
                Net Worth
              </span>
            </div>
            <p className="text-[32px] font-bold leading-none tracking-tight text-sofi-ink tabular-nums">
              $0
              <span className="align-super text-[16px]">.00</span>
            </p>
            <p className="mt-1 text-[13px] text-sofi-muted">2 SoFi</p>
            <div className="mt-8 h-1.5 w-10 rounded-sm bg-sofi-blue" />
          </article>

          {/* Credit Score */}
          <article className="rounded-2xl border border-sofi-border/70 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="mb-3 flex items-start justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-sofi-muted">
                Credit Score
              </span>
              <span className="rounded-full bg-[#f0f0f0] px-2 py-0.5 text-[11px] font-semibold text-sofi-muted">
                Free
              </span>
            </div>
            <p className="text-[15px] font-bold leading-snug text-sofi-ink">
              Monitor credit score for free and get rewarded when it goes up
            </p>
            <button
              type="button"
              className="mt-3 text-[14px] font-semibold text-sofi-link hover:underline"
            >
              Activate
            </button>
            <div className="mt-6">
              <div className="h-2 w-full rounded-full bg-gradient-to-r from-[#d8d8d8] via-[#c8c8c8] to-[#e8e8e8]" />
              <div className="mt-2 flex justify-between text-[10px] text-sofi-muted tabular-nums">
                <span>300</span>
                <span>600</span>
                <span className="font-semibold text-sofi-link">657</span>
                <span>719</span>
                <span>780</span>
                <span>850</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
