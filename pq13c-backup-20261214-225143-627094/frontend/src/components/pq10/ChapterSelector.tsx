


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
          <img className="pq13b-chapter-preview" src={import.meta.env.BASE_URL+"assets/pq13b/chapter"+chapter.key+".png"} alt="Ilustración conceptual del capítulo" /><div className="pq10-card-top">{chapter.key}</div>
          <strong>{chapter.title}</strong>
          <span>{chapter.subtitle}</span>
          <em>{chapter.unlocked === false ? "Próximamente" : "Disponible"}</em>
        </button>
      ))}
    </section>
  );
}
