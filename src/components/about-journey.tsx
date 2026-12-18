"use client";

import { useState } from "react";

const stages = [
  {
    id: "source",
    label: "Sourcing",
    copy: "Experience that begins with understanding a diamond’s journey, from its source to its final setting.",
  },
  {
    id: "shape",
    label: "Cut & polish",
    copy: "Expertise spanning more than twelve distinctive diamond shapes, with each cut bringing a different character to the light.",
  },
  {
    id: "make",
    label: "Fine jewellery",
    copy: "Precision manufacturing, cutting, polishing and fine jewellery creation, brought together with a considered hand.",
  },
] as const;

export function AboutJourney() {
  const [activeStage, setActiveStage] = useState<(typeof stages)[number]["id"]>("source");
  const activeCopy = stages.find((stage) => stage.id === activeStage)?.copy ?? stages[0].copy;

  return <div className="taste-journey-copy">
    <h2 id="journey-title">A diamond is never just a stone.</h2>
    <p className="taste-journey-lede">It carries the precision of every hand and every decision that shaped it.</p>
    <div className="taste-journey-tabs" role="group" aria-label="Explore the diamond journey">
      {stages.map((stage) => <button
        className={activeStage === stage.id ? "is-active" : ""}
        type="button"
        key={stage.id}
        aria-pressed={activeStage === stage.id}
        onClick={() => setActiveStage(stage.id)}
      >{stage.label}</button>)}
    </div>
    <p className="taste-journey-detail" aria-live="polite">{activeCopy}</p>
  </div>;
}
