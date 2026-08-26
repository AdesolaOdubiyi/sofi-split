import { HomeHero } from "@/components/home/hero";
import { RecentTxnSplitEntry } from "@/components/home/recent-txn-split";
import { CoachInsights } from "@/components/home/coach-insights";
import { MemberBenefits } from "@/components/home/member-benefits";
import { ToolsCalculators } from "@/components/home/tools-calculators";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <RecentTxnSplitEntry />
      <CoachInsights />
      <MemberBenefits />
      <ToolsCalculators />
    </>
  );
}
