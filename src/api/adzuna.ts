// src/api/adzuna.ts
export type AdzunaJob = {
  id: string;
  title: string;
  company?: { display_name: string };
  location?: { display_name: string };
  created: string;
  redirect_url: string;
};

export type AdzunaResponse = {
  results: AdzunaJob[];
  count: number; // total results for the search
};

const APP_ID = import.meta.env.VITE_ADZUNA_APP_ID as string;
const APP_KEY = import.meta.env.VITE_ADZUNA_APP_KEY as string;

const RESULTS_PER_PAGE = 20;

export async function searchOntarioJobs(query: string, page: number) {
  if (!APP_ID || !APP_KEY) {
    throw new Error("Missing Adzuna API key (check .env.local)");
  }

  const params = new URLSearchParams({
    app_id: APP_ID,
    app_key: APP_KEY,
    what: query,
    where: "Ontario",
    results_per_page: RESULTS_PER_PAGE.toString(),
  });

  const url = `https://api.adzuna.com/v1/api/jobs/ca/search/${page}?${params.toString()}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Adzuna error: ${res.status}`);

  const data = (await res.json()) as AdzunaResponse;

  return {
    jobs: data.results,
    total: data.count,
    perPage: 20,
  };
}