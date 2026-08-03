"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, Job } from "@/lib/api";

export default function JobApplyPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = Number(params.id);

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api
      .getJob(jobId)
      .then(setJob)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [jobId]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.applyToJob(jobId, {
        candidate_name: candidateName,
        candidate_email: candidateEmail,
        resume_url: resumeUrl,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="p-8">Loading...</div>;
  if (!job) return <div className="p-8 text-red-500">Job not found</div>;

  if (submitted) {
    return (
      <main className="max-w-xl mx-auto p-8 text-center">
        <h1 className="text-2xl font-bold mb-2">Application Submitted 🎉</h1>
        <p className="text-gray-600 mb-6">
          Thanks for applying to <strong>{job.title}</strong>. You can track your status anytime.
        </p>
        <button
          onClick={() => router.push("/track")}
          className="bg-black text-white rounded-lg px-4 py-2 text-sm hover:bg-gray-800"
        >
          Track My Applications
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-1">{job.title}</h1>
      <p className="text-sm text-gray-500 mb-4">{job.location || "Remote / Unspecified"}</p>
      <p className="text-gray-700 whitespace-pre-wrap mb-8">{job.description}</p>

      <h2 className="text-lg font-semibold mb-3">Apply for this job</h2>

      <form onSubmit={handleApply} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            className="w-full border rounded-lg px-3 py-2"
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Resume URL</label>
          <input
            type="url"
            placeholder="https://drive.google.com/..."
            className="w-full border rounded-lg px-3 py-2"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Application"}
        </button>
      </form>
    </main>
  );
}