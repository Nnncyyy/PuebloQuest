
import React from "react";

export type ChapterCard = {
  key: string;
  title: string;
  subtitle: string;
  unlocked?: boolean;
};

type Props = {
  chapters: ChapterCard[];
  active: string;
  onSelect: (key: string) => void;
};

export default function ChapterSelector({ chapters, active, onSelect }: Props) {
  return (
    <section className="pq10-chapters">
      {chapters.map((chapter) => (
        <button
          key={chapter.key}
          className={`pq10-chapter-card ${active === chapter.key ? "active" : ""}`}
          onClick={() => onSelect(chapter.key)}
        >
          <div className="pq10-card-top">{chapter.key}</div>
          <strong>{chapter.title}</strong>
          <span>{chapter.subtitle}</span>
          <em>{chapter.unlocked === false ? "Próximamente" : "Disponible"}</em>
        </button>
      ))}
    </section>
  );
}
