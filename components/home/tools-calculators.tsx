import { GraduationCap, Home, LifeBuoy, Wallet } from "lucide-react";

const TOOLS = [
  {
    label: "Life insurance calculator",
    icon: LifeBuoy,
    iconBg: "bg-[#fde8ec]",
    iconColor: "text-[#d6455d]",
    linked: true,
  },
  {
    label: "Mortgage calculator",
    icon: Home,
    iconBg: "bg-[#fde8ec]",
    iconColor: "text-[#c45c6a]",
    linked: false,
  },
  {
    label: "Personal loan calculator",
    icon: Wallet,
    iconBg: "bg-[#e3f2fa]",
    iconColor: "text-[#8b5a2b]",
    linked: false,
  },
  {
    label: "Student loan refinance calculator",
    icon: GraduationCap,
    iconBg: "bg-[#e3f2fa]",
    iconColor: "text-sofi-link",
    linked: false,
  },
] as const;

export function ToolsCalculators() {
  return (
    <section className="bg-white px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="mb-6 text-[28px] font-bold tracking-tight text-sofi-ink sm:text-[32px]">
          Tools and calculators
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {TOOLS.map(({ label, icon: Icon, iconBg, iconColor, linked }) => (
            <button
              key={label}
              type="button"
              className="flex items-center gap-4 rounded-2xl border border-sofi-border bg-white px-5 py-5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-shadow hover:shadow-sm"
            >
              <span
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}
              >
                <Icon className={`h-6 w-6 ${iconColor}`} strokeWidth={1.75} />
              </span>
              <span
                className={[
                  "text-[16px] font-semibold",
                  linked
                    ? "text-sofi-link underline underline-offset-2"
                    : "text-sofi-ink",
                ].join(" ")}
              >
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
