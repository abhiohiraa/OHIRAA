"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type FadeContentProps = {
  as?: "article" | "div" | "figure" | "header";
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  threshold?: number;
  style?: CSSProperties;
};

export function FadeContent({
  as: Element = "div",
  children,
  className,
  duration = 800,
  delay = 0,
  stagger = 0,
  threshold = 0.01,
  style,
}: FadeContentProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    element.dataset.fadeReady = "true";
    Array.from(element.children).forEach((child, index) => {
      (child as HTMLElement).style.transitionDelay = `${delay + stagger * index}ms`;
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.fadeVisible = "true";
      observer.disconnect();
    }, { threshold: Math.min(Math.max(threshold, 0), 1) });

    observer.observe(element);
    return () => observer.disconnect();
  }, [delay, stagger, threshold]);

  const Tag = Element as "article";
  return (
    <Tag
      ref={ref as never}
      className={className}
      data-fade-content="true"
      style={{
        "--fade-duration": `${duration}ms`,
        "--fade-delay": `${delay}ms`,
        "--fade-stagger": `${stagger}ms`,
        ...style,
      } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
