import { useCallback, useEffect, useMemo, useState } from "react";
import { searchOntarioJobs } from "../api/adzuna";
import type { AdzunaJob } from "../api/adzuna";
import { saveJob, isJobSaved, loadSavedJobs, type SavedJob } from "../utils/storage";

export default function HomePage() {
  const [jobs, setJobs] = useState<AdzunaJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("software");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Track saved IDs locally so buttons update instantly
  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    const existing = loadSavedJobs();
    return new Set(existing.map((j) => j.id));
  });

  const fetchJobs = useCallback(
    async (newPage = 1) => {
      try {
        setLoading(true);
        setError(null);

        const data = await searchOntarioJobs(query, newPage);

        setJobs(data.jobs);
        setPage(newPage);

        const pages = Math.ceil(data.total / data.perPage);
        setTotalPages(pages);
      } catch (err) {
        console.error(err);
        setError("Could not load jobs.");
      } finally {
        setLoading(false);
      }
    },
    [query]
  );

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs]);

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // makes Enter work
    fetchJobs(1);
  }

  function handleSave(job: AdzunaJob) {
    const saved: SavedJob = {
      id: job.id,
      title: job.title,
      company: job.company?.display_name ?? "Unknown",
      location: job.location?.display_name ?? "Ontario",
      created: job.created,
      redirectUrl: job.redirect_url,
    };

    saveJob(saved);

    setSavedIds((prev) => {
      const next = new Set(prev);
      next.add(job.id);
      return next;
    });
  }

  const canShowPager = useMemo(() => totalPages > 1, [totalPages]);

  return (
    <div className="tracker">
      <h1 className="trackerTitle">Ontario Jobs</h1>

      <div className="toolbar">
        <form onSubmit={handleSearch} className="toolbarTop">
          <label>Keyword:</label>

          <input value={query} onChange={(e) => setQuery(e.target.value)} />

          <button type="submit" disabled={loading}>
            Search
          </button>
        </form>

        <div className="toolbarBottom">
          <p>Showing {jobs.length} results</p>
        </div>
      </div>

      {loading && <p>Loading jobs...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <ul className="jobList">
        {jobs.map((job) => {
          const alreadySaved = savedIds.has(job.id) || isJobSaved(job.id);

          return (
            <li key={job.id} className="jobCard">
              <div className="jobHeader">
                <div className="jobMain">
                  <strong>{job.company?.display_name ?? "Unknown"}</strong> — {job.title}
                </div>
              </div>

              <div className="jobDate">
                {job.location?.display_name ?? "Ontario"} ·{" "}
                {new Date(job.created).toLocaleDateString()}
              </div>

              <div style={{ marginTop: "0.6rem", display: "flex", gap: "1rem" }}>
                <a
                  href={job.redirect_url}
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

                <button
                  onClick={() => handleSave(job)}
                  disabled={alreadySaved}
                  style={{
                    background: alreadySaved ? "#16a34a" : "#334155",
                    color: "white",
                    border: "none",
                    padding: "6px 10px",
                    borderRadius: "6px",
                    cursor: alreadySaved ? "default" : "pointer",
                  }}
                >
                  {alreadySaved ? "Saved" : "Save"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {canShowPager && (
        <div className="pager">
          <button className="pagerBtn" onClick={() => fetchJobs(1)} disabled={loading || page === 1}>
            First
          </button>

          <button className="pagerBtn" onClick={() => fetchJobs(page - 1)} disabled={loading || page === 1}>
            Prev
          </button>

          <span className="pagerInfo">
            Page <strong>{page}</strong> / {totalPages}
          </span>

          <button
            className="pagerBtn"
            onClick={() => fetchJobs(page + 1)}
            disabled={loading || page >= totalPages}
          >
            Next
          </button>

          <button
            className="pagerBtn"
            onClick={() => fetchJobs(totalPages)}
            disabled={loading || page >= totalPages}
          >
            Last
          </button>
        </div>
      )}
    </div>
  );
}