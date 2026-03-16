// src/utils/storage.ts

import type { Job } from "../types/job";

const SAVED_JOBS_KEY = "savedJobs";
const TRACKED_JOBS_KEY = "trackedJobs";

/* -----------------------------
   Saved jobs (from Adzuna)
------------------------------ */
export type SavedJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  created: string;
  redirectUrl: string;
};

export function loadSavedJobs(): SavedJob[] {
  try {
    const raw = localStorage.getItem(SAVED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedJob[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJob(job: SavedJob) {
  const existing = loadSavedJobs();
  if (existing.some((j) => j.id === job.id)) return;

  const next = [job, ...existing];
  localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
}

export function removeSavedJob(id: string) {
  const existing = loadSavedJobs();
  const next = existing.filter((j) => j.id !== id);
  localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
}

export function clearSavedJobs() {
  localStorage.removeItem(SAVED_JOBS_KEY);
}

export function isJobSaved(id: string) {
  return loadSavedJobs().some((j) => j.id === id);
}

/* -----------------------------
   Tracked jobs (your own list)
------------------------------ */
export function loadJobs(): Job[] {
  try {
    const raw = localStorage.getItem(TRACKED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Job[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJobs(jobs: Job[]) {
  localStorage.setItem(TRACKED_JOBS_KEY, JSON.stringify(jobs));
}