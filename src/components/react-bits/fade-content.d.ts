import type { CSSProperties, ReactNode } from "react";

type FadeContentProps = {
  as?: "article" | "div" | "figure" | "header" | "section";
  children: ReactNode;
  className?: string;
  effect?: "fade" | "focus" | "develop" | "dissolve" | "mist" | "pixel";
  blur?: boolean | number;
  duration?: number;
  delay?: number;
  ease?: string;
  threshold?: number;
  stagger?: number;
  trigger?: "scroll" | "mount";
  style?: CSSProperties;
  id?: string;
};

export default function FadeContent(props: FadeContentProps): ReactNode;

