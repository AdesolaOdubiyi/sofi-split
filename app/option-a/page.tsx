import { redirect } from "next/navigation";

/** Legacy mock gallery — product lives under /split. */
export default function OptionARedirect() {
  redirect("/split");
}
