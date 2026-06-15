import Link from "next/link";
import { ServerDetailClient } from "../../components/server-detail-client";

export default async function ServerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="hero-radial min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Link href="/" className="text-sm font-medium text-brand hover:text-brand/80">
          Back to overview
        </Link>
        <ServerDetailClient serverId={id} />
      </div>
    </main>
  );
}
