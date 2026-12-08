import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export function PawIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="7" cy="9" r="2" />
      <circle cx="12" cy="6.5" r="2" />
      <circle cx="17" cy="9" r="2" />
      <circle cx="19" cy="13.5" r="1.75" />
      <path d="M12 12c-3 0-5.5 2.4-5.5 5 0 1.6 1.2 2.5 2.7 2.5 1 0 1.9-.4 2.8-.4s1.8.4 2.8.4c1.5 0 2.7-.9 2.7-2.5 0-2.6-2.5-5-5.5-5Z" />
    </svg>
  );
}

export function DogIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 5.5 4 8.5c-.7.9-.4 2.2.6 2.7L6 12v4a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4v-4l1.4-.8c1-.5 1.3-1.8.6-2.7l-2.5-3a2 2 0 0 0-2.7-.3L13.5 6h-3L9.2 5.2a2 2 0 0 0-2.7.3Z" />
      <circle cx="9.5" cy="12" r="0.8" fill="currentColor" />
      <circle cx="14.5" cy="12" r="0.8" fill="currentColor" />
      <path d="M10.8 15.2c.7.6 1.7.6 2.4 0" />
      <path d="M12 13.8v1.4" />
    </svg>
  );
}

export function CatIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5 10V5.2a.8.8 0 0 1 1.3-.6L9.5 7h5l3.2-2.4a.8.8 0 0 1 1.3.6V10a7 7 0 0 1-14 0Z" />
      <circle cx="9.5" cy="11.5" r="0.8" fill="currentColor" />
      <circle cx="14.5" cy="11.5" r="0.8" fill="currentColor" />
      <path d="M11 14.5h2l-1 1.1-1-1.1Z" />
      <path d="M3 13.5h3M18 13.5h3M3.5 16l2.8-.6M17.7 15.4l2.8.6" />
    </svg>
  );
}

export function BoneIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M17.5 10a2.5 2.5 0 1 0-1.9-4.1L14.5 7l-5 5-1.1 1.1a2.5 2.5 0 1 0-2 4.3 2.5 2.5 0 1 0 4.3-2l1.1-1.1 5-5 1.1-1.1a2.5 2.5 0 0 0-.4.8Z" />
    </svg>
  );
}

export function FishIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 12c2.2-3.8 6.4-5.5 10.5-4.2 1.2.4 2.4 1.8 3 4.2-.6 2.4-1.8 3.8-3 4.2-4.1 1.3-8.3-.4-10.5-4.2Z" />
      <path d="M6.5 12 3 8.5v7L6.5 12Z" />
      <circle cx="15.5" cy="11" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function YarnBallIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M6 7.5c3.5.5 7 3 8.5 7.5" />
      <path d="M4.5 12.5c3.5-.5 8 .8 11.5 3.8" />
      <path d="M12.5 4.2c-2.5 3-3.5 7-2.8 13.3" />
      <path d="M16.5 16c1.5 1.5 2.5 3.5 4.5 3.5" />
    </svg>
  );
}

export function PetHomeIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
      <path d="M12 16.8c-1.8-1.3-3-2.3-3-3.6a1.7 1.7 0 0 1 3-1.1 1.7 1.7 0 0 1 3 1.1c0 1.3-1.2 2.3-3 3.6Z" />
    </svg>
  );
}

export function HeartPawIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20.5s-7.5-4.7-9-9.3C1.8 7.5 4.5 4 8.2 4c2 0 3.3 1.1 3.8 2.2.5-1.1 1.8-2.2 3.8-2.2 3.7 0 6.4 3.5 5.2 7.2-1.5 4.6-9 9.3-9 9.3Z" />
      <circle cx="9.6" cy="10.2" r="0.9" fill="currentColor" />
      <circle cx="12" cy="9.2" r="0.9" fill="currentColor" />
      <circle cx="14.4" cy="10.2" r="0.9" fill="currentColor" />
      <path d="M12 12c-1.1 0-2 .9-2 1.8 0 .7.6 1.2 1.3 1.2h1.4c.7 0 1.3-.5 1.3-1.2 0-.9-.9-1.8-2-1.8Z" />
    </svg>
  );
}
