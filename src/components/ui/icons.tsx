import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps): IconProps {
  return {
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: false,
    ...props,
  };
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.25 10.25L13.5 13.5" />
    </svg>
  );
}

/** Задвижка: два треугольника на трубе. */
export function ValveIcon(props: IconProps) {
  return (
    <svg {...base({ viewBox: "0 0 16 16", ...props })}>
      <path d="M3 4.5v7l5-3.5-5-3.5zM13 4.5v7l-5-3.5 5-3.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 2.5v8M4.75 7.5L8 10.75l3.25-3.25M3 13.5h10" />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M1.75 4h7.5v6.5h-7.5zM9.25 6.5h2.75l2.25 2.25v1.75h-5" />
      <circle cx="4.5" cy="11.75" r="1.25" />
      <circle cx="11.5" cy="11.75" r="1.25" />
    </svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 2.25l6 10.5H2l6-10.5z" />
      <path d="M8 6.5v2.75M8 11.25v.01" />
    </svg>
  );
}

/** Знак кабинета: сечение трубы. */
export function LogoMark(props: IconProps) {
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden focusable={false} {...props}>
      <circle cx="14" cy="14" r="12" fill="var(--color-pipe)" />
      <circle cx="14" cy="14" r="7" fill="var(--color-paper)" />
      <circle cx="14" cy="14" r="12" fill="none" stroke="var(--color-pipe-deep)" strokeWidth="1.5" />
    </svg>
  );
}
