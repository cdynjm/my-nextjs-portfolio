"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useContext } from "react";
import { ThemeContext } from "@/components/layout";
import { GitHubCalendar } from "react-github-calendar";
import {
  ArrowUpRightIcon,
  CodeBracketIcon,
  LockClosedIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { FaGithub } from "react-icons/fa";

const USERNAME = "cdynjm";
const PROFILE_URL = `https://github.com/${USERNAME}`;
const FALLBACK_AVATAR_URL = "/image/me.png";

function trustedGitHubUrl(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;

  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      !url.username &&
      !url.password
    ) {
      return url.toString();
    }
  } catch {
    // Ignore malformed URLs returned by the public API.
  }

  return fallback;
}

function trustedAvatarUrl(value: string | null | undefined) {
  if (!value) return FALLBACK_AVATAR_URL;

  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.hostname === "avatars.githubusercontent.com" &&
      !url.username &&
      !url.password
    ) {
      return url.toString();
    }
  } catch {
    // Ignore malformed URLs returned by the public API.
  }

  return FALLBACK_AVATAR_URL;
}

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
const percentageFormat = new Intl.NumberFormat("en", {
  maximumFractionDigits: 1,
});

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  CSS: "#663399",
  JavaScript: "#f1e05a",
  Vue: "#41b883",
  PHP: "#4F5D95",
  Blade: "#f7523f",
  HTML: "#e34c26",
  "C#": "#178600",
  Kotlin: "#A97BFF",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
  PowerShell: "#012456",
  Dockerfile: "#384d54",
  SCSS: "#c6538c",
  Go: "#00ADD8",
  Rust: "#dea584",
  JSON: "#292929",
  Markdown: "#083fa1",
};

const PRIVATE_PROJECTS = [
  {
    name: "ALMA",
    description:
      "Automated Leave Management Assistant for the Province of Southern Leyte.",
    languages: ["TypeScript"],
  },
  {
    name: "AIWMS",
    description:
      "AI Virtual Workforce Management System — an AI agents virtual office for connected assistants and workflows.",
    languages: ["TypeScript", "C#", "PowerShell"],
  },
  {
    name: "SLGOVHUB Web App",
    description:
      "Landing page with AI Agent and list of all portals, developed for the Province of Southern Leyte.",
    languages: ["TypeScript", "JavaScript"],
  },
  {
    name: "PROMOTORS",
    description:
      "A comprehensive system for managing and monitoring equipment, fuel, oil and other inventory, developed for the Province of Southern Leyte.",
    languages: ["TypeScript"],
  },
  {
    name: "BudgeTRACK",
    description:
      "A comprehensive system for managing and monitoring budget allocations and expenditures, developed for the Province of Southern Leyte.",
    languages: ["TypeScript"],
  },
  {
    name: "DOTA | DTS",
    description:
      "A comprehensive system for tracking documents and transactions using QR Code, developed for the Province of Southern Leyte.",
    languages: ["PHP", "JavaScript", "SCSS"],
  },
  {
    name: "StockPilot",
    description: "A SaaS platform for business inventory management.",
    languages: ["PHP"],
  },
  {
    name: "SOLEPGEA",
    description:
      "A comprehensive system for managing and monitoring contributions & loans of employees, developed for the Province of Southern Leyte.",
    languages: ["PHP", "TypeScript"],
  },
] as const;

function languageColor(language: string) {
  return LANGUAGE_COLORS[language] ?? "#8b949e";
}

function useGitHubLanguages(
  repositories: GitHubRepository[] | null | undefined,
) {
  const [languagesByRepository, setLanguagesByRepository] = useState<
    Record<number, Record<string, number> | null>
  >({});

  useEffect(() => {
    if (!repositories?.length) return;

    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 10_000);

    Promise.all(
      repositories.map(async (repository) => {
        try {
          const response = await fetch(
            `https://api.github.com/repos/${USERNAME}/${encodeURIComponent(repository.name)}/languages`,
            {
              headers: { Accept: "application/vnd.github+json" },
              signal: controller.signal,
            },
          );

          if (!response.ok) return [repository.id, null] as const;

          const languageBytes = (await response.json()) as Record<
            string,
            number
          >;
          return [repository.id, languageBytes] as const;
        } catch {
          return [repository.id, null] as const;
        }
      }),
    )
      .then((results) => {
        if (!active) return;

        const nextLanguagesByRepository: Record<
          number,
          Record<string, number> | null
        > = {};
        results.forEach(([repositoryId, languageBytes]) => {
          nextLanguagesByRepository[repositoryId] = languageBytes;
        });
        setLanguagesByRepository(nextLanguagesByRepository);
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [repositories]);

  return languagesByRepository;
}

function RepositoryLanguageBreakdown({
  repositoryName,
  languages,
}: {
  repositoryName: string;
  languages: Record<string, number>;
}) {
  const entries = Object.entries(languages)
    .filter(([, bytes]) => bytes > 0)
    .sort(([, leftBytes], [, rightBytes]) => rightBytes - leftBytes);
  const totalBytes = entries.reduce((total, [, bytes]) => total + bytes, 0);

  if (totalBytes === 0) return null;

  const breakdown = entries
    .map(
      ([name, bytes]) =>
        `${name} ${percentageFormat.format((bytes / totalBytes) * 100)}%`,
    )
    .join(", ");

  return (
    <div className="mt-4">
      <p className="mb-2 text-[11px] font-semibold text-gray-700">Languages</p>
      <div
        role="img"
        aria-label={`${repositoryName} language breakdown: ${breakdown}`}
        className="flex h-1.5 w-full overflow-hidden rounded-full bg-gray-200"
      >
        {entries.map(([language, bytes]) => (
          <span
            key={language}
            aria-hidden="true"
            className="h-full shrink-0"
            style={{
              width: `${(bytes / totalBytes) * 100}%`,
              backgroundColor: languageColor(language),
            }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[10px] leading-4 text-gray-500">
        {entries.map(([language, bytes]) => (
          <li
            key={language}
            className="inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: languageColor(language) }}
            />
            <span>{language}</span>
            <span className="text-gray-400">
              {percentageFormat.format((bytes / totalBytes) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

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
  const languagesByRepository = useGitHubLanguages(repositories);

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
                  src={trustedAvatarUrl(profile?.avatar_url)}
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
                    href={trustedGitHubUrl(profile?.html_url, PROFILE_URL)}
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
              <p className="mt-2 max-w-xl text-xs leading-5 text-gray-500">
                This page shows selected public repositories alongside non-clickable
                summaries of private projects. Other work is omitted for privacy
                and confidentiality.
              </p>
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
              {repositories.map((repository) => {
                const languageBytes = languagesByRepository[repository.id];
                const hasLanguageBreakdown = Boolean(
                  languageBytes &&
                    Object.values(languageBytes).some((bytes) => bytes > 0),
                );

                return (
                  <a
                    key={repository.id}
                    href={trustedGitHubUrl(repository.html_url, PROFILE_URL)}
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
                    {hasLanguageBreakdown ? (
                      <RepositoryLanguageBreakdown
                        repositoryName={repository.name}
                        languages={languageBytes ?? {}}
                      />
                    ) : (
                      repository.language && (
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-gray-500">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: languageColor(repository.language),
                            }}
                          />
                          {repository.language}
                        </span>
                      )
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-5 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <StarIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {numberFormat.format(repository.stargazers_count)}
                      </span>
                      <span title={`Pushed ${shortDate(repository.pushed_at)}`}>
                        Updated {shortDate(repository.pushed_at)}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          <section className="mt-12" aria-labelledby="private-projects-heading">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-900">
                Private repositories
              </p>
              <h3
                id="private-projects-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-gray-950 md:text-3xl"
              >
                Selected private projects
              </h3>
              <p className="mt-2 max-w-2xl text-xs leading-5 text-gray-500">
                These are non-clickable summaries using project details already
                published on this portfolio. Language names are shown without
                percentages because private repository code is not available here.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {PRIVATE_PROJECTS.map((project) => (
                <article
                  key={project.name}
                  className="flex min-h-52 flex-col rounded-2xl border border-gray-200/80 bg-surface p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gray-100 text-gray-700">
                      <LockClosedIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-600">
                      <LockClosedIcon className="h-3 w-3" aria-hidden="true" />
                      Private
                    </span>
                  </div>
                  <h4 className="mt-5 break-words text-base font-bold text-gray-950">
                    {project.name}
                  </h4>
                  <p className="mt-2 line-clamp-3 text-sm leading-5 text-gray-500">
                    {project.description}
                  </p>
                  <div className="mt-auto pt-4">
                    <p className="mb-2 text-[11px] font-semibold text-gray-700">
                      Languages
                    </p>
                    <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-[10px] leading-4 text-gray-500">
                      {project.languages.map((language) => (
                        <li
                          key={language}
                          className="inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: languageColor(language) }}
                          />
                          {language}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
