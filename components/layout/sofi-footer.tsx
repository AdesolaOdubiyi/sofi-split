import { ShieldCheck } from "lucide-react";

const LEGAL_LINKS = [
  ["Privacy & Security", "Your Privacy Options"],
  ["Terms of Use", "NMLS Access"],
  ["Disclaimers", "Eligibility Criteria"],
  ["Licenses"],
] as const;

export function SofiFooter() {
  return (
    <footer className="border-t border-sofi-border bg-sofi-footer">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-16">
          <h2 className="shrink-0 text-[18px] font-bold text-sofi-ink">Legal</h2>
          <div className="grid flex-1 gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-4">
            {LEGAL_LINKS.map((column, i) => (
              <ul key={i} className="space-y-2">
                {column.map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-sofi-link hover:underline"
                    >
                      {label}
                      {label === "Your Privacy Options" ? (
                        <ShieldCheck
                          className="h-3.5 w-3.5"
                          strokeWidth={2}
                          aria-hidden
                        />
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-sm border border-sofi-ink/80 bg-white px-4 py-3 text-center">
          <p className="text-[12px] font-bold uppercase tracking-wide text-sofi-ink">
            Investments are not FDIC insured • Are not bank guaranteed • May
            lose value
          </p>
        </div>

        <div className="mt-6 space-y-3 text-[11px] leading-relaxed text-sofi-muted">
          <p>
            <sup>1</sup> SoFi Plus APY Benefit is a promotional rate available to
            eligible members. Rates and terms are illustrative for this
            prototype and do not represent a live SoFi offer.
          </p>
          <p>
            This page is a non-production prototype built for demonstration
            purposes. Product names, offers, and disclosures are simplified
            representations of the SoFi member experience and are not official
            SoFi materials.
          </p>
          <p>
            Banking services are illustrative only. Investments shown are for
            UI reference. Equal Housing Lender concepts are represented for
            visual fidelity.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-sofi-border pt-6 text-[12px] text-sofi-muted sm:flex-row sm:items-center">
          <p>© 2026 Social Finance, LLC (prototype)</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="rounded bg-sofi-ink px-2.5 py-1.5 text-[10px] font-semibold text-white">
              App Store
            </span>
            <span className="rounded bg-sofi-ink px-2.5 py-1.5 text-[10px] font-semibold text-white">
              Google Play
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              SSL Encrypted
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
