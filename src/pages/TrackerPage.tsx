import { useEffect, useMemo, useState } from "react";
import type { Job, JobStatus } from "../types/job";
import { loadJobs, saveJobs } from "../utils/storage";

export default function TrackerPage() {
  const [jobs, setJobs] = useState<Job[]>(() => loadJobs());

  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState<JobStatus>("Applied");

  const [filterStatus, setFilterStatus] = useState<JobStatus | "All">("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    saveJobs(jobs);
  }, [jobs]);

  function addJob() {
    const c = company.trim();
    const p = position.trim();
    if (!c || !p) return;

    const alreadyExists = jobs.some(
      (job) =>
        job.company.toLowerCase() === c.toLowerCase() &&
        job.position.toLowerCase() === p.toLowerCase()
    );

    if (alreadyExists) return;

    const newJob: Job = {
      id: crypto.randomUUID(),
      company: c,
      position: p,
      status,
      dateApplied: new Date().toISOString(),
    };

    setJobs((prev) => [...prev, newJob]);
    setCompany("");
    setPosition("");
    setStatus("Applied");
  }

  function deleteJob(id: string) {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  function updateStatus(id: string, newStatus: JobStatus) {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, status: newStatus } : job))
    );
  }

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();

    return (filterStatus === "All" ? jobs : jobs.filter((j) => j.status === filterStatus))
      .filter((j) => {
        if (!q) return true;
        return j.company.toLowerCase().includes(q) || j.position.toLowerCase().includes(q);
      })
      .slice()
      .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied));
  }, [jobs, filterStatus, search]);

  const counts = useMemo(() => {
    return jobs.reduce(
      (acc, j) => {
        acc[j.status] += 1;
        return acc;
      },
      { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 } as Record<JobStatus, number>
    );
  }, [jobs]);

  function getStatusBadgeStyle(s: JobStatus): React.CSSProperties {
    const base: React.CSSProperties = {
      display: "inline-block",
      padding: "0.15rem 0.5rem",
      borderRadius: "999px",
      color: "white",
      fontSize: "0.8rem",
      fontWeight: 700,
      marginRight: "0.5rem",
    };

    switch (s) {
      case "Applied":
        return { ...base, background: "#6b7280" };
      case "Interview":
        return { ...base, background: "#3b82f6" };
      case "Offer":
        return { ...base, background: "#22c55e" };
      case "Rejected":
        return { ...base, background: "#ef4444" };
      default:
        return base;
    }
  }

  return (
    <div className="tracker">
      <h1 className="trackerTitle">Track Jobs</h1>

      <div className="toolbar">
        <div className="toolbarTop">
          <div className="filterSection">
            <label style={{ marginRight: "0.5rem" }}>Filter:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as JobStatus | "All")}
            >
              <option value="All">All</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <form
            className="addSection"
            onSubmit={(e) => {
              e.preventDefault();
              addJob();
            }}
          >
            <input
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <input
              placeholder="Position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            />
            <select value={status} onChange={(e) => setStatus(e.target.value as JobStatus)}>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button type="submit">Add</button>
          </form>
        </div>

        <div className="toolbarBottom">
          <div style={{ marginBottom: "0.5rem" }}>
            <label style={{ marginRight: "0.5rem" }}>Search:</label>
            <input
              placeholder="Company or position..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <p>
            Showing {filteredJobs.length} of {jobs.length}
          </p>

          <div className="statRow">
            <div className="statPill applied">
              Applied <span>{counts.Applied}</span>
            </div>
            <div className="statPill interview">
              Interview <span>{counts.Interview}</span>
            </div>
            <div className="statPill offer">
              Offer <span>{counts.Offer}</span>
            </div>
            <div className="statPill rejected">
              Rejected <span>{counts.Rejected}</span>
            </div>
          </div>
        </div>
      </div>

      <ul className="jobList">
        {filteredJobs.map((job) => (
          <li key={job.id} className="jobCard">
            <div className="jobHeader">
              <div className="jobMain">
                <strong>{job.company}</strong> — {job.position}
              </div>

              <button
                className="dangerBtn"
                onClick={() => deleteJob(job.id)}
              >
                Delete
              </button>
            </div>

            <div className="jobMetaRow">
              <span className="statusBadge" style={getStatusBadgeStyle(job.status)}>
                {job.status}
              </span>

              <select
                className="statusSelect"
                value={job.status}
                onChange={(e) => updateStatus(job.id, e.target.value as JobStatus)}
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="jobDate">
              Applied: {new Date(job.dateApplied).toLocaleDateString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}