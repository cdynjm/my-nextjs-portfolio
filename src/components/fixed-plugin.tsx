import { ArrowUpCircleIcon } from "@heroicons/react/24/solid";

export function FixedPlugin() {
  return (
    <a
      href="#top"
      aria-label="Back to top"
      className="fixed bottom-24 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-gray-200 bg-surface text-gray-900 shadow-lg shadow-gray-900/10 transition hover:-translate-y-1 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 sm:bottom-28 md:bottom-5"
    >
      <ArrowUpCircleIcon className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
