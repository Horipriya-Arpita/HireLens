import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">HireLens</h1>
        <p className="text-gray-500">A simplified candidate screening platform</p>
      </div>

      <div className="flex gap-6">
        <Link
          href="/recruiter/jobs"
          className="px-6 py-4 border rounded-lg hover:bg-gray-50 transition text-center w-48"
        >
          <div className="font-semibold text-lg">I&apos;m a Recruiter</div>
          <div className="text-sm text-gray-500">Manage jobs & applications</div>
        </Link>

        <Link
          href="/jobs"
          className="px-6 py-4 border rounded-lg hover:bg-gray-50 transition text-center w-48"
        >
          <div className="font-semibold text-lg">I&apos;m a Candidate</div>
          <div className="text-sm text-gray-500">Browse jobs & apply</div>
        </Link>
      </div>
    </main>
  );
}