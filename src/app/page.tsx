import { Dashboard } from "@/components/dashboard";
import { listRepos } from "@/lib/repos";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { repos, source } = await listRepos();
  return <Dashboard repos={repos} source={source} />;
}
