import type { ReactNode } from "react";

const icons: Record<string, ReactNode> = {
  book: (
    <>
      <path d="M12 7c-3-3-6-3-9-2v14c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 2v14" />
      <path d="M6 9c1.4 0 2.6.4 4 1.2M6 13c1.4 0 2.6.4 4 1.2m4-4c1.4-.8 2.6-1.2 4-1.2m-4 5.2c1.4-.8 2.6-1.2 4-1.2" />
    </>
  ),
  home: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <rect x="14" y="14" width="7" height="7" rx="1.2" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m8 14-2 8 6-3 6 3-2-8m-6-5 1.5 1.5L14 8" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  spark: (
    <>
      <path d="M11 2c0 6-3 9-9 9 6 0 9 3 9 9 0-6 3-9 9-9-6 0-9-3-9-9Z" />
      <path d="M19 2v6m-3-3h6m-4 15h4m-2-2v4" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  bulb: <path d="M8 15a6 6 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3Zm1 6h6M12 2V1M4 5 2 3m18 2 2-2M3 11H1m22 0h-2" />,
  play: <path d="m8 5 12 7-12 7z" fill="currentColor" />,
  pause: <path d="M9 5v14m6-14v14" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  volume: <path d="M4 9h4l4-4v14l-4-4H4Zm12 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" />,
  zoom: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 5 5m-13-10h6m-3-3v6" />
    </>
  ),
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.5-.7L4 21l1.7-5a9 9 0 0 1-.7-3.5A8.5 8.5 0 0 1 13.5 4H14a8.5 8.5 0 0 1 7 7.5Z" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1" />
    </>
  ),
  refresh: <path d="M20 10a8 8 0 1 0-1 7m1-12v5h-5" />,
  history: <path d="M4 12a8 8 0 1 1 2 5m-2-10v5h5m3-5v5l3 2" />,
  flask: <path d="M9 3h6m-5 0v7l-6 9a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-9V3M7 15h10" />,
};

export function Icon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {icons[name]}
    </svg>
  );
}
