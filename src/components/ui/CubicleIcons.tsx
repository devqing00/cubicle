"use client";

import React from "react";

export interface CubicleIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
  className?: string;
}

function createIcon(
  displayName: string,
  render: (sw: number | string) => React.ReactNode
) {
  const Icon = React.forwardRef<SVGSVGElement, CubicleIconProps>(
    ({ size = 20, strokeWidth = 1.85, className = "", ...props }, ref) => (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={props["aria-label"] ? undefined : true}
        className={`shrink-0 ${className}`}
        {...props}
      >
        {render(strokeWidth)}
      </svg>
    )
  );
  Icon.displayName = displayName;
  return Icon;
}

// Soft duotone backdrop helper echoing HugeIcons Bulk/Duotone rounded aesthetic
const DT = { fill: "currentColor", fillOpacity: 0.16, stroke: "none" } as const;
const DTF = { fill: "currentColor", fillOpacity: 0.16 } as const;

export const Activity = createIcon("Activity", () => (
  <>
    <rect x="2.5" y="2.5" width="19" height="19" rx="6" {...DT} />
    <path d="M3.5 12h3.8l2.6-6.2 4.2 12.4 2.6-6.2h3.8" />
  </>
));

export const AlertCircle = createIcon("AlertCircle", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <path d="M12 8v4.5" />
    <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none" />
  </>
));

export const AlertTriangle = createIcon("AlertTriangle", () => (
  <>
    <path
      d="M10.35 3.9L2.8 17.35A1.9 1.9 0 004.45 20.2h15.1a1.9 1.9 0 001.65-2.85L13.65 3.9a1.9 1.9 0 00-3.3 0z"
      {...DTF}
    />
    <path d="M12 9v4" />
    <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
  </>
));

export const Archive = createIcon("Archive", () => (
  <>
    <rect x="4.5" y="8" width="15" height="12" rx="3" {...DTF} />
    <rect x="2.75" y="4" width="18.5" height="4" rx="1.5" {...DTF} />
    <path d="M10 12.5h4" />
  </>
));

export const ArchiveRestore = createIcon("ArchiveRestore", () => (
  <>
    <rect x="4.5" y="8" width="15" height="12" rx="3" {...DTF} />
    <rect x="2.75" y="4" width="18.5" height="4" rx="1.5" {...DTF} />
    <path d="M12 16.5v-5M9.75 13.5L12 11.25l2.25 2.25" />
  </>
));

export const ArrowLeft = createIcon("ArrowLeft", () => (
  <>
    <path d="M19 12H5.5" />
    <path d="M11 6.25L5.25 12 11 17.75" />
  </>
));

export const ArrowRight = createIcon("ArrowRight", () => (
  <>
    <path d="M5 12h13.5" />
    <path d="M13 6.25L18.75 12 13 17.75" />
  </>
));

export const ArrowUp = createIcon("ArrowUp", () => (
  <>
    <path d="M12 19V5.5" />
    <path d="M6.25 11L12 5.25 17.75 11" />
  </>
));

export const ArrowUpRight = createIcon("ArrowUpRight", () => (
  <>
    <path d="M7 17L17 7" />
    <path d="M9.5 7H17v7.5" />
  </>
));

export const Award = createIcon("Award", () => (
  <>
    <circle cx="12" cy="8.75" r="5.5" {...DTF} />
    <path d="M8.5 13.3L7.25 21 12 18.4 16.75 21l-1.25-7.7" />
  </>
));

export const Ban = createIcon("Ban", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <path d="M6.2 6.2l11.6 11.6" />
  </>
));

export const Bell = createIcon("Bell", () => (
  <>
    <path
      d="M6.25 10.25a5.75 5.75 0 1111.5 0c0 4.65 1.85 6.35 1.85 6.35H4.4s1.85-1.7 1.85-6.35z"
      {...DTF}
    />
    <path d="M9.8 19.6a2.35 2.35 0 004.4 0" />
  </>
));

export const BookOpen = createIcon("BookOpen", () => (
  <>
    <path d="M2.75 5.5c0-1.1.9-1.9 2-1.75 2.9.35 5.4 1.35 7.25 2.75v13.75c-2.2-1.5-4.7-2.4-7.45-2.65a1.85 1.85 0 01-1.8-1.85V5.5z" {...DTF} />
    <path d="M21.25 5.5c0-1.1-.9-1.9-2-1.75-2.9.35-5.4 1.35-7.25 2.75v13.75c2.2-1.5 4.7-2.4 7.45-2.65a1.85 1.85 0 001.8-1.85V5.5z" {...DTF} />
  </>
));

export const Calendar = createIcon("Calendar", () => (
  <>
    <rect x="3" y="4.75" width="18" height="16.25" rx="4" {...DTF} />
    <path d="M3 9.75h18M8 2.75v3.5M16 2.75v3.5" />
    <circle cx="8.5" cy="14" r="0.85" fill="currentColor" stroke="none" />
    <circle cx="12" cy="14" r="0.85" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="14" r="0.85" fill="currentColor" stroke="none" />
  </>
));

export const CalendarCheck = createIcon("CalendarCheck", () => (
  <>
    <rect x="3" y="4.75" width="18" height="16.25" rx="4" {...DTF} />
    <path d="M3 9.75h18M8 2.75v3.5M16 2.75v3.5" />
    <path d="M9 15l2 2 4-4" />
  </>
));

export const CalendarOff = createIcon("CalendarOff", () => (
  <>
    <rect x="3" y="4.75" width="18" height="16.25" rx="4" {...DTF} />
    <path d="M3 9.75h18M8 2.75v3.5M16 2.75v3.5" />
    <path d="M9.75 13l4.5 4.5M14.25 13l-4.5 4.5" />
  </>
));

export const CalendarPlus = createIcon("CalendarPlus", () => (
  <>
    <rect x="3" y="4.75" width="18" height="16.25" rx="4" {...DTF} />
    <path d="M3 9.75h18M8 2.75v3.5M16 2.75v3.5" />
    <path d="M12 12.75v5M9.5 15.25h5" />
  </>
));

export const Camera = createIcon("Camera", () => (
  <>
    <path d="M3 9.5A3 3 0 016 6.5h1.5l1.3-2A2 2 0 0110.45 3.6h3.1a2 2 0 011.65.9l1.3 2H18a3 3 0 013 3v7a3 3 0 01-3 3H6a3 3 0 01-3-3v-7z" {...DTF} />
    <circle cx="12" cy="13" r="3.4" />
  </>
));

export const CameraOff = createIcon("CameraOff", () => (
  <>
    <rect x="3" y="6.5" width="18" height="13" rx="3" {...DT} />
    <path d="M3.5 3.5l17 17" />
    <path d="M8.5 6.5h7.5a3 3 0 013 3v4.5M5 9v7.5a3 3 0 003 3h8.2" />
  </>
));

export const Check = createIcon("Check", () => (
  <path d="M4.75 12.5l4.75 4.75L19.25 7.5" />
));

export const CheckCircle2 = createIcon("CheckCircle2", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <path d="M8.5 12.25l2.4 2.4 4.8-4.9" />
  </>
));

export const ChevronLeft = createIcon("ChevronLeft", () => (
  <path d="M14.75 6.25L8.75 12l6 5.75" />
));

export const ChevronRight = createIcon("ChevronRight", () => (
  <path d="M9.25 6.25L15.25 12l-6 5.75" />
));

export const Clock = createIcon("Clock", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <path d="M12 7.25V12l3.25 2" />
  </>
));

export const Compass = createIcon("Compass", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3" {...DTF} />
  </>
));

export const Copy = createIcon("Copy", () => (
  <>
    <rect x="8.75" y="8.75" width="11.5" height="11.5" rx="3" {...DTF} />
    <path d="M15.25 8.75V6.75a3 3 0 00-3-3h-5.5a3 3 0 00-3 3v5.5a3 3 0 003 3h2" />
  </>
));

export const CreditCard = createIcon("CreditCard", () => (
  <>
    <rect x="2.75" y="5" width="18.5" height="14" rx="3.5" {...DTF} />
    <path d="M2.75 10h18.5M7 14.5h3.5" />
  </>
));

export const Database = createIcon("Database", () => (
  <>
    <ellipse cx="12" cy="5.75" rx="8" ry="3" {...DTF} />
    <path d="M4 5.75v12.5c0 1.66 3.58 3 8 3s8-1.34 8-3V5.75" />
    <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
  </>
));

export const Edit3 = createIcon("Edit3", () => (
  <>
    <path d="M13.8 5.2l5 5L8.6 20.4H3.6v-5L13.8 5.2z" {...DTF} />
    <path d="M12.5 20.4h8" />
  </>
));

export const ExternalLink = createIcon("ExternalLink", () => (
  <>
    <path d="M14.5 3.75h5.75V9.5M19.75 4.25L11 13" />
    <path d="M10.75 5.25H6.75a3 3 0 00-3 3v9a3 3 0 003 3h9a3 3 0 003-3v-4" />
  </>
));

export const Eye = createIcon("Eye", () => (
  <>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" {...DTF} />
    <circle cx="12" cy="12" r="2.8" />
  </>
));

export const EyeOff = createIcon("EyeOff", () => (
  <>
    <path d="M3.5 3.5l17 17" />
    <path d="M9.9 5.9A9.6 9.6 0 0112 5.5c6 0 9.5 6.5 9.5 6.5a16.8 16.8 0 01-3.2 4.1M6.4 7.7C3.9 9.5 2.5 12 2.5 12s3.5 6.5 9.5 6.5a9.4 9.4 0 004-.9" />
  </>
));

export const FileCheck2 = createIcon("FileCheck2", () => (
  <>
    <path d="M14 2.75H7.25a3 3 0 00-3 3v12.5a3 3 0 003 3h9.5a3 3 0 003-3V8.5L14 2.75z" {...DTF} />
    <path d="M13.75 2.75V8.5h5.75M8.75 14.25l2.1 2.1 4.4-4.4" />
  </>
));

export const FileText = createIcon("FileText", () => (
  <>
    <path d="M14 2.75H7.25a3 3 0 00-3 3v12.5a3 3 0 003 3h9.5a3 3 0 003-3V8.5L14 2.75z" {...DTF} />
    <path d="M13.75 2.75V8.5h5.75M8.5 13h7M8.5 16.5h4.5" />
  </>
));

export const Film = createIcon("Film", () => (
  <>
    <rect x="3" y="4" width="18" height="16" rx="3.5" {...DTF} />
    <path d="M7.75 4v16M16.25 4v16M3 12h18M3 8h4.75M3 16h4.75M16.25 8H21M16.25 16H21" />
  </>
));

export const FolderOpen = createIcon("FolderOpen", () => (
  <>
    <path d="M3 7.5a3 3 0 013-3h3.6l2 2.25H18a3 3 0 013 3v7a3 3 0 01-3 3H6a3 3 0 01-3-3v-9.25z" {...DTF} />
    <path d="M3 10.5h18" />
  </>
));

export const Globe = createIcon("Globe", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <ellipse cx="12" cy="12" rx="4" ry="9.25" />
    <path d="M3.25 9.25h17.5M3.25 14.75h17.5" />
  </>
));

export const Globe2 = Globe;

export const GraduationCap = createIcon("GraduationCap", () => (
  <>
    <path d="M2.5 9.25L12 4.5l9.5 4.75L12 14 2.5 9.25z" {...DTF} />
    <path d="M6.25 11.4v4.85c0 1.4 2.55 2.75 5.75 2.75s5.75-1.35 5.75-2.75V11.4M20.5 9.75v5.5" />
  </>
));

export const History = createIcon("History", () => (
  <>
    <circle cx="12" cy="12" r="9" {...DT} />
    <path d="M3.5 12a8.5 8.5 0 102.5-6L3.5 8.5" />
    <path d="M3.5 4.5v4h4M12 7.75V12l2.75 1.8" />
  </>
));

export const Laptop = createIcon("Laptop", () => (
  <>
    <rect x="4" y="4.75" width="16" height="11" rx="2.5" {...DTF} />
    <path d="M2.25 18.75h19.5" />
  </>
));

export const Layers = createIcon("Layers", () => (
  <>
    <path d="M12 3.25L3.25 8 12 12.75 20.75 8 12 3.25z" {...DTF} />
    <path d="M3.25 12.25L12 17l8.75-4.75M3.25 16.5L12 21.25l8.75-4.75" />
  </>
));

export const LayoutGrid = createIcon("LayoutGrid", () => (
  <>
    <rect x="3.25" y="3.25" width="7.25" height="7.25" rx="2.4" {...DTF} />
    <rect x="13.5" y="3.25" width="7.25" height="7.25" rx="2.4" {...DTF} />
    <rect x="3.25" y="13.5" width="7.25" height="7.25" rx="2.4" {...DTF} />
    <rect x="13.5" y="13.5" width="7.25" height="7.25" rx="2.4" {...DTF} />
  </>
));

export const Link2 = createIcon("Link2", () => (
  <>
    <path d="M9.5 16.25H7.25a4.25 4.25 0 010-8.5H9.5M14.5 7.75h2.25a4.25 4.25 0 010 8.5H14.5" />
    <path d="M8.5 12h7" />
  </>
));

export const Lock = createIcon("Lock", () => (
  <>
    <rect x="4.5" y="10.25" width="15" height="10.5" rx="3.5" {...DTF} />
    <path d="M8 10.25V7.75a4 4 0 118 0v2.5" />
    <circle cx="12" cy="15.25" r="1.2" fill="currentColor" stroke="none" />
  </>
));

export const LogOut = createIcon("LogOut", () => (
  <>
    <path d="M9.5 20.25H6.75a3 3 0 01-3-3V6.75a3 3 0 013-3H9.5" />
    <path d="M16 7.75L20.25 12 16 16.25M20 12H9.5" />
  </>
));

export const Mail = createIcon("Mail", () => (
  <>
    <rect x="2.75" y="4.75" width="18.5" height="14.5" rx="3.5" {...DTF} />
    <path d="M3.5 7.25l7.15 5.25a2.3 2.3 0 002.7 0L20.5 7.25" />
  </>
));

export const Menu = createIcon("Menu", () => (
  <path d="M4.5 7h15M4.5 12h15M4.5 17h10" />
));

export const MessageSquare = createIcon("MessageSquare", () => (
  <>
    <path
      d="M4 7.5a4 4 0 014-4h8a4 4 0 014 4v6.25a4 4 0 01-4 4h-4.6L6.6 21v-3.25H8A4 4 0 014 13.75V7.5z"
      {...DTF}
    />
    <path d="M8.5 9.5h7M8.5 12.75h4.5" />
  </>
));

export const Mic = createIcon("Mic", () => (
  <>
    <rect x="8.75" y="2.75" width="6.5" height="11" rx="3.25" {...DTF} />
    <path d="M5.5 11.25a6.5 6.5 0 0013 0M12 17.75V21" />
  </>
));

export const MicOff = createIcon("MicOff", () => (
  <>
    <rect x="8.75" y="2.75" width="6.5" height="11" rx="3.25" {...DT} />
    <path d="M3.5 3.5l17 17M8.75 8.5V6a3.25 3.25 0 016.5 0v4.25M5.5 11.25a6.5 6.5 0 0010.7 4.95M12 17.75V21" />
  </>
));

export const Minus = createIcon("Minus", () => <path d="M5.5 12h13" />);

export const MoveHorizontal = createIcon("MoveHorizontal", () => (
  <>
    <path d="M7.5 8.25L3.75 12l3.75 3.75M16.5 8.25L20.25 12l-3.75 3.75M4.5 12h15" />
  </>
));

export const Pause = createIcon("Pause", () => (
  <>
    <rect x="5.75" y="4.25" width="4.5" height="15.5" rx="2" {...DTF} />
    <rect x="13.75" y="4.25" width="4.5" height="15.5" rx="2" {...DTF} />
  </>
));

export const Phone = createIcon("Phone", () => (
  <path
    d="M6.4 3.5h2.6a1.5 1.5 0 011.45 1.15l.75 3.1a1.5 1.5 0 01-.45 1.45L9.1 10.65a12.3 12.3 0 004.25 4.25l1.45-1.65a1.5 1.5 0 011.45-.45l3.1.75a1.5 1.5 0 011.15 1.45v2.6a2 2 0 01-2.18 2A16.5 16.5 0 014.4 5.68 2 2 0 016.4 3.5z"
    {...DTF}
  />
));

export const Play = createIcon("Play", () => (
  <path
    d="M6.75 5.4c0-1.15 1.25-1.85 2.25-1.28l10.25 6.08a1.5 1.5 0 010 2.6L9 18.88c-1 .57-2.25-.13-2.25-1.28V5.4z"
    {...DTF}
  />
));

export const Plus = createIcon("Plus", () => (
  <path d="M12 5.25v13.5M5.25 12h13.5" />
));

export const RefreshCw = createIcon("RefreshCw", () => (
  <>
    <circle cx="12" cy="12" r="8.25" {...DT} />
    <path d="M19.5 12a7.5 7.5 0 01-13.4 4.5M4.5 12a7.5 7.5 0 0113.4-4.5" />
    <path d="M18.2 4.75V8h-3.25M5.8 19.25V16h3.25" />
  </>
));

export const Save = createIcon("Save", () => (
  <>
    <path d="M5 4h11.5L20 7.5V19a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 19V6.5A2.5 2.5 0 016.5 4H5z" {...DTF} />
    <rect x="8" y="4" width="6.5" height="4.5" rx="1" />
    <rect x="7.5" y="13.5" width="9" height="8" rx="1.5" />
  </>
));

export const Scale = createIcon("Scale", () => (
  <>
    <path d="M12 3.5v17M7.5 20.5h9M4.5 7.25h15" />
    <path d="M6 7.25l-2.75 6a3.1 3.1 0 005.5 0L6 7.25z" {...DTF} />
    <path d="M18 7.25l-2.75 6a3.1 3.1 0 005.5 0L18 7.25z" {...DTF} />
  </>
));

export const Search = createIcon("Search", () => (
  <>
    <circle cx="11" cy="11" r="7" {...DTF} />
    <path d="M16.25 16.25L20.5 20.5" />
  </>
));

export const Send = createIcon("Send", () => (
  <>
    <path
      d="M20.6 3.9L3.55 10.6c-.85.33-.8 1.56.08 1.82l6.65 1.98 1.98 6.65c.26.88 1.49.93 1.82.08L20.6 3.9z"
      {...DTF}
    />
    <path d="M10.3 14.3l4.2-4.2" />
  </>
));

export const Settings = createIcon("Settings", () => (
  <>
    <path
      d="M12 3.25c.9 0 1.68.58 1.96 1.42l.24.75a1.5 1.5 0 001.9.95l.74-.24a2.05 2.05 0 012.38.94 2.05 2.05 0 01-.28 2.48l-.55.55a1.5 1.5 0 000 2.12l.55.55a2.05 2.05 0 01-2.1 3.42l-.74-.24a1.5 1.5 0 00-1.9.95l-.24.75a2.05 2.05 0 01-3.92 0l-.24-.75a1.5 1.5 0 00-1.9-.95l-.74.24a2.05 2.05 0 01-2.1-3.42l.55-.55a1.5 1.5 0 000-2.12l-.55-.55a2.05 2.05 0 012.1-3.42l.74.24a1.5 1.5 0 001.9-.95l.24-.75A2.05 2.05 0 0112 3.25z"
      {...DTF}
    />
    <circle cx="12" cy="11.2" r="2.8" fill="none" />
  </>
));

export const Shield = createIcon("Shield", () => (
  <path
    d="M12 2.75l7.5 3.1v5.9c0 4.6-3.1 8.15-7.5 9.5-4.4-1.35-7.5-4.9-7.5-9.5v-5.9L12 2.75z"
    {...DTF}
  />
));

export const ShieldAlert = createIcon("ShieldAlert", () => (
  <>
    <path
      d="M12 2.75l7.5 3.1v5.9c0 4.6-3.1 8.15-7.5 9.5-4.4-1.35-7.5-4.9-7.5-9.5v-5.9L12 2.75z"
      {...DTF}
    />
    <path d="M12 8.25v4" />
    <circle cx="12" cy="15.5" r="0.8" fill="currentColor" stroke="none" />
  </>
));

export const ShieldCheck = createIcon("ShieldCheck", () => (
  <>
    <path
      d="M12 2.75l7.5 3.1v5.9c0 4.6-3.1 8.15-7.5 9.5-4.4-1.35-7.5-4.9-7.5-9.5v-5.9L12 2.75z"
      {...DTF}
    />
    <path d="M8.75 12l2.25 2.25 4.25-4.5" />
  </>
));

export const SlidersHorizontal = createIcon("SlidersHorizontal", () => (
  <>
    <path d="M4 7h4m4 0h8M4 12h9m4 0h3M4 17h3m4 0h9" />
    <circle cx="10" cy="7" r="2" {...DTF} />
    <circle cx="15" cy="12" r="2" {...DTF} />
    <circle cx="9" cy="17" r="2" {...DTF} />
  </>
));

export const Sparkles = createIcon("Sparkles", () => (
  <>
    <path
      d="M12 3.25l1.65 4.7a2.5 2.5 0 001.55 1.55L19.9 11.15l-4.7 1.65a2.5 2.5 0 00-1.55 1.55L12 19.05l-1.65-4.7a2.5 2.5 0 00-1.55-1.55L4.1 11.15l4.7-1.65a2.5 2.5 0 001.55-1.55L12 3.25z"
      {...DTF}
    />
    <path d="M18.75 3.75v2.5M17.5 5h2.5" />
  </>
));

export const Star = createIcon("Star", () => (
  <path
    d="M12 3.25l2.65 5.45 6 .88-4.35 4.25 1.03 5.97L12 16.95l-5.33 2.85 1.03-5.97-4.35-4.25 6-.88L12 3.25z"
    {...DTF}
  />
));

export const StickyNote = createIcon("StickyNote", () => (
  <>
    <path d="M6.5 3.5h11a3 3 0 013 3v8.5l-5.5 5.5H6.5a3 3 0 01-3-3v-11a3 3 0 013-3z" {...DTF} />
    <path d="M15 20.5V16a2 2 0 012-2h3.5" />
  </>
));

export const Trash2 = createIcon("Trash2", () => (
  <>
    <path d="M5.5 7.5h13l-.9 10.7a3 3 0 01-3 2.8H9.4a3 3 0 01-3-2.8L5.5 7.5z" {...DTF} />
    <path d="M3.75 7.25h16.5M9.5 4.25h5M10 11.5v5M14 11.5v5" />
  </>
));

export const User = createIcon("User", () => (
  <>
    <circle cx="12" cy="8.25" r="3.75" {...DTF} />
    <path d="M4.75 19.75c0-3.3 3.25-5.75 7.25-5.75s7.25 2.45 7.25 5.75" {...DTF} />
  </>
));

export const UserCheck = createIcon("UserCheck", () => (
  <>
    <circle cx="9.75" cy="8.25" r="3.75" {...DTF} />
    <path d="M3.5 19.75c0-3.2 2.8-5.5 6.25-5.5s6.25 2.3 6.25 5.5" {...DTF} />
    <path d="M16 11.5l2 2 3.5-3.5" />
  </>
));

export const Users = createIcon("Users", () => (
  <>
    <circle cx="9.25" cy="8.25" r="3.5" {...DTF} />
    <path d="M3.25 19.5c0-3.05 2.7-5.25 6-5.25s6 2.2 6 5.25" {...DTF} />
    <path d="M16.25 5.25a3.25 3.25 0 010 6.2M20.75 19.5c0-2.15-1.2-3.95-3.2-4.8" />
  </>
));

export const Video = createIcon("Video", () => (
  <>
    <rect x="2.75" y="6" width="13.25" height="12" rx="3.5" {...DTF} />
    <path d="M16 10.25l4.15-2.45a1 1 0 011.5.86v6.68a1 1 0 01-1.5.86L16 13.75" {...DTF} />
  </>
));

export const Volume2 = createIcon("Volume2", () => (
  <>
    <path d="M4 9.5h3.25l4.75-4v13l-4.75-4H4a1.25 1.25 0 01-1.25-1.25v-2.5A1.25 1.25 0 014 9.5z" {...DTF} />
    <path d="M15.75 8.75a4.6 4.6 0 010 6.5M18.6 6a8.5 8.5 0 010 12" />
  </>
));

export const VolumeX = createIcon("VolumeX", () => (
  <>
    <path d="M4 9.5h3.25l4.75-4v13l-4.75-4H4a1.25 1.25 0 01-1.25-1.25v-2.5A1.25 1.25 0 014 9.5z" {...DTF} />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </>
));

export const Wallet = createIcon("Wallet", () => (
  <>
    <rect x="3" y="5.75" width="18" height="13.5" rx="3.5" {...DTF} />
    <path d="M15.5 11.25H21v3.5h-5.5a1.75 1.75 0 010-3.5z" {...DTF} />
  </>
));

export const Wifi = createIcon("Wifi", () => (
  <>
    <path d="M2.75 9.25a13.5 13.5 0 0118.5 0M6.25 12.75a8.75 8.75 0 0111.5 0M9.5 16.25a4 4 0 015 0" />
    <circle cx="12" cy="19.25" r="1.15" fill="currentColor" stroke="none" />
  </>
));

export const X = createIcon("X", () => (
  <path d="M6.25 6.25l11.5 11.5M17.75 6.25l-11.5 11.5" />
));

export const XCircle = createIcon("XCircle", () => (
  <>
    <circle cx="12" cy="12" r="9.25" {...DTF} />
    <path d="M9.25 9.25l5.5 5.5M14.75 9.25l-5.5 5.5" />
  </>
));
