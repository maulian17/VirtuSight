import Link from "next/link";
import { ServerDetailClient } from "../../components/server-detail-client";

export default async function ServerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Link href="/" className="text-sm font-medium text-emerald-300 hover:text-emerald-200">
          Back to overview
        </Link>
        <ServerDetailClient serverId={id} />
      </div>
    </main>
  );
}
