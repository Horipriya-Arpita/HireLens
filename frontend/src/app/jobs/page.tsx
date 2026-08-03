"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Job } from "@/lib/api";

export default function OpenJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getJobs()
      .then((all) => setJobs(all.filter((j) => j.status === "open")))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <main className="max-w-3xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Open Jobs</h1>
        <Link href="/track" className="text-sm text-blue-600 hover:underline">
          Track my applications
        </Link>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="flex flex-col gap-3">
        {jobs.length === 0 && <p className="text-gray-500">No open jobs right now.</p>}
        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/jobs/${job.id}`}
            className="border rounded-lg p-4 hover:bg-gray-50"
          >
            <div className="font-semibold">{job.title}</div>
            <div className="text-sm text-gray-500">{job.location || "Remote / Unspecified"}</div>
          </Link>
        ))}
      </div>
    </main>
  );
}