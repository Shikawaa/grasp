import { Page } from "@/components/carnet/page";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import paper from "@/components/carnet/paper-content.module.css";

export function TomorrowCard({
  id,
  label,
  title,
  position,
  tone,
}: {
  id: string;
  label: string;
  title: string;
  position: string;
  tone: TapeTone;
}) {
  return (
    <Page className={paper.content} color={tone}>
      <Tape className={paper.tape} id={`${id}:label`} tone={tone}>{label}</Tape>
      <h4 className={paper.title} data-paper-title>{title}</h4>
      <p className={paper.meta}>{position}</p>
    </Page>
  );
}
