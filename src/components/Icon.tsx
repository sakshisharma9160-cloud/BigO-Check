import type { ReactNode } from 'react';

export type IconName =
  | 'brand'
  | 'overview'
  | 'complexity'
  | 'bug'
  | 'flow'
  | 'solutions'
  | 'topics'
  | 'radar'
  | 'history'
  | 'sun'
  | 'moon'
  | 'sample'
  | 'paste'
  | 'copy'
  | 'trash'
  | 'play'
  | 'download'
  | 'refresh'
  | 'close'
  | 'arrow';

const paths: Record<IconName, ReactNode> = {
  brand: <><path d="M4.5 7.2 12 3l7.5 4.2v9.6L12 21l-7.5-4.2z" /><path d="M8 9h8v6H8z" /><path d="M12 9v6" /></>,
  overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  complexity: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 3-4 3 2 5-7" /><path d="M16 6h2v2" /></>,
  bug: <><path d="M8 8h8v8a4 4 0 0 1-8 0z" /><path d="M9 5.5 12 8l3-2.5M4 10h4m8 0h4M4 15h4m8 0h4M6 4l2 2m10-2-2 2" /></>,
  flow: <><rect x="9" y="3" width="6" height="5" rx="2.5" /><rect x="3" y="16" width="6" height="5" rx="1.5" /><rect x="15" y="16" width="6" height="5" rx="1.5" /><path d="M12 8v4m-6 4v-3h12v3" /></>,
  solutions: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" /></>,
  topics: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8m-8 3h6" /></>,
  radar: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12 18.5 5.5M12 3.5v2m8.5 6.5h-2" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
  history: <><path d="M3.5 11a8.5 8.5 0 1 1 2.4 5.9" /><path d="M3.5 4.5V11h6.5M12 7v5l3 2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z" />,
  sample: <><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2z" /><path d="M14 3.5V8h4M8 12l-2 2 2 2m8-4 2 2-2 2m-3-5-2 6" /></>,
  paste: <><rect x="5" y="5" width="14" height="16" rx="2" /><path d="M9 5V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1m-6 5h6m-6 4h6m-6 4h4" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  trash: <><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
  play: <path d="m8 5 11 7-11 7z" />,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v3h14v-3" /></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
};

export default function Icon({ name, size = 17, strokeWidth = 1.7 }: { name: IconName; size?: number; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
