import { redirect } from "next/navigation";

export default async function OptionADetailRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/split/${id}`);
}
