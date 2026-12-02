import { Page } from "@/components/carnet/page";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./sources-list.module.css";

export type LessonSource = { id: string; title: string; site: string; license: string | null; url: string };

export function SourcesList({
  id,
  title,
  sources,
  tone,
  folded = false,
}: {
  id: string;
  title: string;
  sources: readonly LessonSource[];
  tone: TapeTone;
  folded?: boolean;
}) {
  const links = (
    <ul role="list" className={paper.list}>
      {sources.map((source) => (
        <li className={styles.source} key={source.id}>
          <a className={paper.body} href={source.url}>{source.title}</a>
          <p className={paper.meta}>{source.site}</p>
          {source.license && <p className={paper.meta}>{source.license}</p>}
        </li>
      ))}
    </ul>
  );
  if (folded) {
    return (
      <details className={styles.details}>
        <summary>{title}</summary>
        {links}
      </details>
    );
  }

  return (
    <Page className={paper.content} color={tone}>
      <h4 className={paper.ribbonHeading}><Tape className={paper.tape} id={`${id}:title`} tone={tone}>{title}</Tape></h4>
      {links}
    </Page>
  );
}
