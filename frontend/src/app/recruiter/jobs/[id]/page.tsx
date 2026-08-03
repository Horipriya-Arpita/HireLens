"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { api, Job, Application, ApplicationStatus } from "@/lib/api";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "applied",
  "under_review",
  "shortlisted",
  "rejected",
  "hired",
];

export default function JobDetailPage() {
  const params = useParams();
  const jobId = Number(params.id);

  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [jobData, appsData] = await Promise.all([
        api.getJob(jobId),
        api.getApplicationsForJob(jobId),
      ]);
      setJob(jobData);
      setTitle(jobData.title);
      setDescription(jobData.description);
      setLocation(jobData.location || "");
      setApplications(appsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load job");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await api.updateJob(jobId, {
        title,
        description,
        location,
      });
      setJob(updated);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function handleClose() {
    if (!confirm("Close this job? Candidates won't be able to apply anymore."))
      return;
    const updated = await api.closeJob(jobId);
    setJob(updated);
  }

  async function handleStatusChange(
    applicationId: number,
    status: ApplicationStatus,
  ) {
    const updated = await api.updateApplicationStatus(applicationId, status);
    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? updated : a)),
    );
  }

  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!job) return null;

  return (
    <main className="max-w-3xl mx-auto p-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          {editing ? (
            <input
              className="text-2xl font-bold border rounded-lg px-2 py-1 mb-1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          ) : (
            <h1 className="text-2xl font-bold">{job.title}</h1>
          )}
          <span
            className={`text-xs px-2 py-1 rounded-full inline-block mt-1 ${
              job.status === "open"
                ? "bg-green-100 text-green-700"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {job.status}
          </span>
        </div>

        <div className="flex gap-2">
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-2 border rounded-lg hover:bg-gray-50 text-sm"
            >
              Edit
            </button>
          )}
          {job.status === "open" && (
            <button
              onClick={handleClose}
              className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm"
            >
              Close Job
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <div className="flex flex-col gap-3 mb-8">
          <textarea
            className="w-full border rounded-lg px-3 py-2 min-h-32"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-black text-white rounded-lg px-4 py-2 text-sm hover:bg-gray-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="border rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-8">
          <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
          {job.location && (
            <p className="text-sm text-gray-500 mt-2">📍 {job.location}</p>
          )}
        </div>
      )}

      <h2 className="text-lg font-semibold mb-3">
        Applications ({applications.length})
      </h2>

      <div className="flex flex-col gap-3">
        {applications.length === 0 && (
          <p className="text-gray-500 text-sm">No applications yet.</p>
        )}
        {applications.map((appItem) => (
          <div key={appItem.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium">{appItem.candidate_name}</div>
                <div className="text-sm text-gray-500">
                  {appItem.candidate_email}
                </div>

                <a
                  href={appItem.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View Resume
                </a>
              </div>
              <select
                value={appItem.status}
                onChange={(e) =>
                  handleStatusChange(
                    appItem.id,
                    e.target.value as ApplicationStatus,
                  )
                }
                className="border rounded-lg px-2 py-1 text-sm"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
