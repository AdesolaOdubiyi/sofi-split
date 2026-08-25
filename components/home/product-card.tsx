import Link from "next/link";

type ProductCardProps = {
  title: string;
  description: string;
  action: string;
  href?: string;
  isNew?: boolean;
};

export function ProductCard({
  title,
  description,
  action,
  href,
  isNew,
}: ProductCardProps) {
  const content = (
    <>
      <div className="min-w-0">
        <h2 className="inline-flex items-center gap-1.5 text-[16px] font-bold text-sofi-ink">
          {title}
          {isNew ? (
            <span className="rounded-[3px] bg-[#e8f6fc] px-1 py-[1px] text-[9px] font-bold uppercase tracking-wide text-sofi-blue-dark">
              New
            </span>
          ) : null}
        </h2>
        <p className="mt-0.5 text-[13px] leading-snug text-sofi-muted">
          {description}
        </p>
      </div>
      <span className="shrink-0 text-[14px] font-semibold text-sofi-link group-hover:underline">
        {action}
      </span>
    </>
  );

  const className =
    "flex items-center justify-between gap-4 rounded-[24px] bg-white px-5 py-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.06)]";

  if (href) {
    return (
      <Link href={href} className={`group ${className} transition-shadow hover:shadow-md`}>
        {content}
      </Link>
    );
  }

  return (
    <div className={className}>
      <div className="min-w-0">
        <h2 className="text-[16px] font-bold text-sofi-ink">{title}</h2>
        <p className="mt-0.5 text-[13px] leading-snug text-sofi-muted">
          {description}
        </p>
      </div>
      <button
        type="button"
        className="shrink-0 text-[14px] font-semibold text-sofi-link hover:underline"
      >
        {action}
      </button>
    </div>
  );
}
