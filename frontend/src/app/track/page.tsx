"use client";

import { useState } from "react";
import { api, Application } from "@/lib/api";

const STATUS_LABELS: Record<string, string> = {
  applied: "Applied",
  under_review: "Under Review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  hired: "Hired",
};

const STATUS_COLORS: Record<string, string> = {
  applied: "bg-blue-100 text-blue-700",
  under_review: "bg-yellow-100 text-yellow-700",
  shortlisted: "bg-purple-100 text-purple-700",
  rejected: "bg-red-100 text-red-700",
  hired: "bg-green-100 text-green-700",
};

export default function TrackPage() {
  const [email, setEmail] = useState("");
  const [applications, setApplications] = useState<Application[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const results = await api.trackApplicationsByEmail(email);
      setApplications(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Track My Applications</h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="email"
          required
          placeholder="you@example.com"
          className="flex-1 border rounded-lg px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white rounded-lg px-4 py-2 hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {applications !== null && (
        <div className="flex flex-col gap-3">
          {applications.length === 0 && (
            <p className="text-gray-500">No applications found for this email.</p>
          )}
          {applications.map((appItem) => (
            <div key={appItem.id} className="border rounded-lg p-4 flex justify-between items-center">
              <div>
                <div className="font-medium">{appItem.job_title || `Application #${appItem.id}`}</div>
                <div className="text-sm text-gray-500">
                  Submitted {new Date(appItem.created_at).toLocaleDateString()}
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[appItem.status]}`}>
                {STATUS_LABELS[appItem.status]}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}