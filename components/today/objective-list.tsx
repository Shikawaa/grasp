import clsx from "clsx";
import { CheckBox } from "@/components/carnet/check-box";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import paper from "@/components/carnet/paper-content.module.css";
import styles from "./objective-list.module.css";

export type ObjectiveTask = { id: string; label: string; completed: boolean };

export function ObjectiveList({
  id,
  title,
  duration,
  completedNote,
  tasks,
  tone,
  onToggle,
}: {
  id: string;
  title: string;
  duration: string;
  completedNote: string;
  tasks: readonly ObjectiveTask[];
  tone: TapeTone;
  onToggle: (id: string) => void;
}) {
  const complete = tasks.length > 0 && tasks.every((task) => task.completed);

  return (
    <Page className={paper.content} color={tone}>
      <h4 className={paper.ribbonHeading}><Tape className={paper.tape} id={`${id}:title`} tone={tone}>{title}</Tape></h4>
      <ul role="list" className={clsx(paper.list, styles.tasks)}>
        {tasks.map((task) => (
          <li className={styles.task} key={task.id}>
            <CheckBox
              checked={task.completed}
              className={styles.choice}
              id={`${id}:${task.id}`}
              label={task.label}
              onClick={() => onToggle(task.id)}
            />
            <span aria-hidden="true" className={clsx(paper.body, task.completed && styles.complete)}>
              {task.label}
            </span>
          </li>
        ))}
      </ul>
      <div>
        <div aria-live="polite">
          {complete && <Note className={paper.note}>{completedNote}</Note>}
        </div>
        <p className={paper.meta}>{duration}</p>
      </div>
    </Page>
  );
}
