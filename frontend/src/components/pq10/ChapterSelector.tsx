import pq13cPreview1 from "../../assets/pq13c/chapter1.png";
import pq13cPreview2 from "../../assets/pq13c/chapter2.png";
import pq13cPreview3 from "../../assets/pq13c/chapter3.png";
import pq13cPreview4 from "../../assets/pq13c/chapter4.png";
import pq13cPreview5 from "../../assets/pq13c/chapter5.png";
import pq13cPreview6 from "../../assets/pq13c/chapter6.png";
const pq13cPreviews = [pq13cPreview1,pq13cPreview2,pq13cPreview3,pq13cPreview4,pq13cPreview5,pq13cPreview6];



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
          <img className="pq13b-chapter-preview" src={pq13cPreviews[Number(chapter.key)-1] ?? pq13cPreviews[0]} alt="Ilustración conceptual del capítulo" /><div className="pq10-card-top">{chapter.key}</div>
          <strong>{chapter.title}</strong>
          <span>{chapter.subtitle}</span>
          <em>{chapter.unlocked === false ? "Próximamente" : "Disponible"}</em>
        </button>
      ))}
    </section>
  );
}
