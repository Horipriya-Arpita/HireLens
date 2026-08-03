"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Job } from "@/lib/api";

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getJobs()
      .then(setJobs)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <main className="max-w-3xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Jobs</h1>
        <Link
          href="/recruiter/jobs/new"
          className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
        >
          + Create Job
        </Link>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="flex flex-col gap-3">
        {jobs.length === 0 && <p className="text-gray-500">No jobs yet.</p>}
        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/recruiter/jobs/${job.id}`}
            className="border rounded-lg p-4 hover:bg-gray-50 flex justify-between items-center"
          >
            <div>
              <div className="font-semibold">{job.title}</div>
              <div className="text-sm text-gray-500">{job.location || "Remote / Unspecified"}</div>
            </div>
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                job.status === "open" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
              }`}
            >
              {job.status}
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}