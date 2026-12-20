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

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 2.5v8M4.75 7.5L8 10.75l3.25-3.25M3 13.5h10" />
    </svg>
  );
}

/** Лоток входящих: заявка получена. */
export function InboxIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.25 9.25h3l1 1.75h3.5l1-1.75h3" />
      <path d="M4 3.25h8l1.75 6v3.5H2.25v-3.5z" />
    </svg>
  );
}

/** Документ: предложение и счёт. */
export function DocumentIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 1.75h5.25l2.75 2.75v9.75H4z" />
      <path d="M9.25 1.75v2.75H12M6 8h4M6 10.5h4" />
    </svg>
  );
}

/** Коробка: заказ собирают на складе. */
export function BoxIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 5L8 2.25 13.5 5v6L8 13.75 2.5 11z" />
      <path d="M2.5 5L8 7.75 13.5 5M8 7.75v6" />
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

/** Знак кабинета: сумка покупателя на круге акцентного цвета. */
export function LogoMark(props: IconProps) {
  return (
    <svg width={32} height={32} viewBox="0 0 32 32" aria-hidden focusable={false} {...props}>
      <circle cx="16" cy="16" r="16" fill="var(--color-accent)" />
      <g fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.25 12.25h13.5l-1.5 8.25H10.75z" />
        <path d="M13 12.25v-1.5a3 3 0 0 1 6 0v1.5" />
      </g>
    </svg>
  );
}
