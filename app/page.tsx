import Dashboard from "@/components/Dashboard";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const items = await listContent();
  return <Dashboard initialItems={items} />;
}
