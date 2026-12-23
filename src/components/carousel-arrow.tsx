import type { ButtonHTMLAttributes } from "react";

type CarouselArrowProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  direction: "previous" | "next";
  appearance?: "default" | "on-image";
};

export function CarouselArrow({
  direction,
  appearance = "default",
  className = "",
  children,
  ...buttonProps
}: CarouselArrowProps) {
  const isPrevious = direction === "previous";

  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      className={`carousel-arrow${appearance === "on-image" ? " carousel-arrow-on-image" : ""}${className ? ` ${className}` : ""}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={isPrevious ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
      </svg>
      {children}
    </button>
  );
}
