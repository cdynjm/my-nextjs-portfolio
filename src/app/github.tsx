"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useContext } from "react";
import { ThemeContext } from "@/components/layout";
import { GitHubCalendar } from "react-github-calendar";
import {
  ArrowUpRightIcon,
  CodeBracketIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { FaGithub } from "react-icons/fa";

const USERNAME = "cdynjm";
const PROFILE_URL = `https://github.com/${USERNAME}`;

type GitHubProfile = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
};

type GitHubRepository = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
};

function useGitHubData<T>(path: string) {
  const [data, setData] = useState<T | null>();

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10_000);
    let active = true;

    fetch(`https://api.github.com/users/${USERNAME}${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub profile is unavailable");
        return response.json() as Promise<T>;
      })
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [path]);

  return data;
}

const numberFormat = new Intl.NumberFormat("en");

function shortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function GitHub() {
  const { dark } = useContext(ThemeContext);
  const profile = useGitHubData<GitHubProfile>("");
  const repositories = useGitHubData<GitHubRepository[]>(
    "/repos?type=owner&sort=pushed&direction=desc&per_page=4",
  );

  const stats = profile
    ? [
        { label: "Public repositories", value: profile.public_repos },
        { label: "Followers", value: profile.followers },
        { label: "Following", value: profile.following },
      ]
    : [];

  return (
    <section
      id="github"
      className="relative isolate overflow-hidden bg-paper-alt px-5 py-20 md:px-8 md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-36 -z-10 h-[30rem] w-[30rem] rounded-full bg-gray-200/70 blur-3xl"
      />

      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gray-900">
              <span className="h-1.5 w-1.5 rounded-full bg-gray-900" />
              Open source & in progress
            </span>
            <h2 className="text-4xl font-extrabold leading-tight tracking-[-0.04em] text-gray-950 md:text-6xl">
              A little more about
              <span className="block text-gray-900">how I build.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-gray-600 md:text-base">
              Explore the projects I&apos;m shipping, the tools I reach for, and
              the steady work behind each contribution square.
            </p>
          </div>

          <a
            href={`${PROFILE_URL}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-gray-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-gray-900/10 transition hover:-translate-y-0.5 hover:bg-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <FaGithub aria-hidden="true" />
            Explore GitHub
            <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-[0.9fr_1.1fr]">
          <article className="flex flex-col justify-between rounded-[1.75rem] bg-gray-950 p-6 text-white shadow-xl shadow-gray-900/10 md:p-8">
            <div>
              <div className="flex items-start gap-4">
                <Image
                  src={profile?.avatar_url ?? `https://github.com/${USERNAME}.png`}
                  alt={`${profile?.name ?? USERNAME} GitHub avatar`}
                  width={80}
                  height={80}
                  className="h-16 w-16 rounded-2xl object-cover ring-1 ring-white/15 md:h-20 md:w-20"
                  unoptimized
                />
                <div className="min-w-0 pt-1">
                  <p className="text-xl font-bold tracking-tight md:text-2xl">
                    {profile?.name ?? "Jemuel Cadayona"}
                  </p>
                  <a
                    href={profile?.html_url ?? PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm text-gray-400 transition hover:text-gray-200"
                  >
                    @{profile?.login ?? USERNAME}
                    <ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <p className="mt-6 max-w-lg text-sm leading-6 text-gray-300">
                {profile?.bio ||
                  "Building thoughtful web experiences and practical systems for real people."}
              </p>

              {(profile?.company || profile?.location) && (
                <p className="mt-3 text-xs font-medium text-gray-400">
                  {[profile.company, profile.location]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="mt-8 grid grid-cols-3 divide-x divide-white/10 border-t border-surface/10 pt-5">
              {profile === undefined ? (
                <p className="col-span-3 py-2 text-sm text-gray-400" aria-live="polite">
                  Loading public profile…
                </p>
              ) : profile === null ? (
                <p className="col-span-3 py-2 text-sm text-gray-400" aria-live="polite">
                  Profile details are temporarily unavailable.
                </p>
              ) : (
                stats.map(({ label, value }) => (
                  <div key={label} className="px-3 first:pl-0 last:pr-0">
                    <p className="text-2xl font-bold tracking-tight md:text-3xl">
                      {numberFormat.format(value)}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-gray-400 sm:text-xs">
                      {label}
                    </p>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="min-w-0 rounded-[1.75rem] border border-gray-200/80 bg-surface p-5 shadow-sm md:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-400">
                  Contribution history
                </p>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-gray-950 md:text-2xl">
                  Consistency over time
                </h3>
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold text-gray-900">
                @{USERNAME}
              </span>
            </div>
            <div
              className="github-calendar-viewport overflow-x-auto rounded-2xl bg-paper-soft p-4 sm:p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500"
              role="region"
              aria-label="Scrollable GitHub contribution calendar"
              tabIndex={0}
            >
              <div className="min-w-[660px]">
                <GitHubCalendar
                  username={USERNAME}
                  className="github-contribution-calendar"
                  colorScheme={dark ? "dark" : "light"}
                  theme={{
                    light: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
                    dark: ["#0e4429", "#006d32", "#26a641", "#39d353", "#55e878"],
                  }}
                  blockSize={12}
                  blockMargin={4}
                  fontSize={12}
                  errorMessage="The contribution calendar is temporarily unavailable."
                />
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              A snapshot of public GitHub activity over the past year.
            </p>
          </article>
        </div>

        <div className="mt-12 md:mt-16">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-900">
                Recently updated
              </p>
              <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-950 md:text-3xl">
                Fresh from the repo list
              </h3>
            </div>
            <a
              href={`${PROFILE_URL}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 text-sm font-semibold text-gray-600 transition hover:text-gray-900 sm:inline-flex"
            >
              All repositories
              <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {repositories === undefined ? (
            <p className="rounded-2xl border border-gray-200 bg-surface p-6 text-sm text-gray-500" aria-live="polite">
              Loading recent repositories…
            </p>
          ) : repositories === null ? (
            <p className="rounded-2xl border border-gray-200 bg-surface p-6 text-sm text-gray-500" aria-live="polite">
              Recent repositories are temporarily unavailable.
            </p>
          ) : repositories.length === 0 ? (
            <p className="rounded-2xl border border-gray-200 bg-surface p-6 text-sm text-gray-500">
              No public repositories to show yet.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {repositories.map((repository) => (
                <a
                  key={repository.id}
                  href={repository.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-52 flex-col rounded-2xl border border-gray-200/80 bg-surface p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gray-400 hover:shadow-xl hover:shadow-gray-900/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gray-100 text-gray-900 transition group-hover:bg-gray-200">
                      <CodeBracketIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowUpRightIcon className="h-4 w-4 text-gray-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-900" aria-hidden="true" />
                  </div>
                  <h4 className="mt-5 break-words text-base font-bold text-gray-950">
                    {repository.name}
                  </h4>
                  <p className="mt-2 line-clamp-3 text-sm leading-5 text-gray-500">
                    {repository.description || "A public project on GitHub."}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-5 text-xs text-gray-500">
                    {repository.language && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-gray-900" />
                        {repository.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <StarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {numberFormat.format(repository.stargazers_count)}
                    </span>
                    <span title={`Pushed ${shortDate(repository.pushed_at)}`}>
                      Updated {shortDate(repository.pushed_at)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
