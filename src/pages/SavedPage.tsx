import { useMemo, useState } from "react";
import {
  clearSavedJobs,
  loadSavedJobs,
  removeSavedJob,
  loadJobs,
  saveJobs,
  type SavedJob,
} from "../utils/storage";
import type { Job } from "../types/job";

export default function SavedPage() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>(() => loadSavedJobs());

  function refresh() {
    setSavedJobs(loadSavedJobs());
  }

  function handleRemove(id: string) {
    removeSavedJob(id);
    refresh();
  }

  function handleClearAll() {
    clearSavedJobs();
    refresh();
  }

  function handleAddToTracker(job: SavedJob) {
    const currentTrackedJobs = loadJobs();

    const alreadyTracked = currentTrackedJobs.some(
      (trackedJob) =>
        trackedJob.company.toLowerCase() === job.company.toLowerCase() &&
        trackedJob.position.toLowerCase() === job.title.toLowerCase()
    );

    if (alreadyTracked) {
      removeSavedJob(job.id);
      refresh();
      return;
    }

    const newTrackedJob: Job = {
      id: crypto.randomUUID(),
      company: job.company,
      position: job.title,
      status: "Applied",
      dateApplied: new Date().toISOString(),
    };

    saveJobs([...currentTrackedJobs, newTrackedJob]);
    removeSavedJob(job.id);
    refresh();
  }

  const hasJobs = savedJobs.length > 0;

  const sortedJobs = useMemo(() => {
    return [...savedJobs].sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()
    );
  }, [savedJobs]);

  return (
    <div className="tracker">
      <h1 className="trackerTitle">Saved Jobs</h1>

      <div className="toolbar">
        <div className="toolbarTop" style={{ display: "flex", gap: "12px" }}>
          <strong>{hasJobs ? `${savedJobs.length} saved` : "No saved jobs"}</strong>

          {hasJobs && (
            <button type="button" onClick={handleClearAll}>
              Clear All
            </button>
          )}
        </div>
      </div>

      {!hasJobs && <p>You haven’t saved any jobs yet. Go to Home and click “Save”.</p>}

      <ul className="jobList">
        {sortedJobs.map((job) => (
          <li key={job.id} className="jobCard">
            <div className="jobHeader">
              <div className="jobMain">
                <strong>{job.company}</strong> — {job.title}
              </div>
            </div>

            <div className="jobDate">
              {job.location} · {new Date(job.created).toLocaleDateString()}
            </div>

            <div
              style={{
                marginTop: "0.6rem",
                display: "flex",
                gap: "1rem",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", gap: "1rem" }}>
                <a
                  href={job.redirectUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: "#60a5fa",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  Open posting →
                </a>

                <button type="button" onClick={() => handleRemove(job.id)}>
                  Remove
                </button>
              </div>

              <button type="button" onClick={() => handleAddToTracker(job)}>
                Add to Tracker
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}