const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type JobStatus = "open" | "closed";
export type ApplicationStatus = "applied" | "under_review" | "shortlisted" | "rejected" | "hired";

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string | null;
  status: JobStatus;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: number;
  job_id: number;
  candidate_name: string;
  candidate_email: string;
  resume_url: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  job_title?: string;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Jobs
  getJobs: (): Promise<Job[]> =>
    fetch(`${API_URL}/jobs`).then((res) => handleResponse<Job[]>(res)),

  getJob: (id: number): Promise<Job> =>
    fetch(`${API_URL}/jobs/${id}`).then((res) => handleResponse<Job>(res)),

  createJob: (data: { title: string; description: string; location?: string }): Promise<Job> =>
    fetch(`${API_URL}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => handleResponse<Job>(res)),

  updateJob: (id: number, data: Partial<{ title: string; description: string; location: string }>): Promise<Job> =>
    fetch(`${API_URL}/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => handleResponse<Job>(res)),

  closeJob: (id: number): Promise<Job> =>
    fetch(`${API_URL}/jobs/${id}/close`, { method: "PATCH" }).then((res) => handleResponse<Job>(res)),

  // Applications
  applyToJob: (
    jobId: number,
    data: { candidate_name: string; candidate_email: string; resume_url: string }
  ): Promise<Application> =>
    fetch(`${API_URL}/jobs/${jobId}/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => handleResponse<Application>(res)),

  getApplicationsForJob: (jobId: number): Promise<Application[]> =>
    fetch(`${API_URL}/jobs/${jobId}/applications`).then((res) => handleResponse<Application[]>(res)),

  updateApplicationStatus: (id: number, status: ApplicationStatus): Promise<Application> =>
    fetch(`${API_URL}/applications/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then((res) => handleResponse<Application>(res)),

  trackApplicationsByEmail: (email: string): Promise<Application[]> =>
    fetch(`${API_URL}/applications/track?email=${encodeURIComponent(email)}`).then((res) =>
      handleResponse<Application[]>(res)
    ),
};