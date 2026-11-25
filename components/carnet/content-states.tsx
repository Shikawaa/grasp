import { LoadingStroke } from "@/components/carnet/drawings";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { TapeButton } from "@/components/carnet/tape-button";
import paper from "./paper-content.module.css";
import styles from "./content-states.module.css";

export function ErrorPage({
  title,
  explanation,
  retry,
  onRetry,
}: {
  title: string;
  explanation: string;
  retry: string;
  onRetry: () => void;
}) {
  return (
    <Page className={paper.content} color="rose">
      <div className={styles.error} role="alert">
        <h4 className={paper.title}><span className={styles.strike}>{title}</span></h4>
        <Note className={paper.note}>{explanation}</Note>
      </div>
      <SecondaryAction accent="butter" className={paper.action} onClick={onRetry}>{retry}</SecondaryAction>
    </Page>
  );
}

export function EmptyState({
  id,
  invite,
  action,
  onAction,
}: {
  id: string;
  invite: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <Page className={paper.content}>
      <Note className={paper.note}>{invite}</Note>
      <TapeButton id={id} onClick={onAction}>{action}</TapeButton>
    </Page>
  );
}

export function LoadingPage({ id, label }: { id: string; label: string }) {
  return (
    <Page className={paper.content}>
      <div className={styles.loading} role="status">
        <span aria-hidden="true"><LoadingStroke id={id} label={label} /></span>
        <Note className={paper.note}>{label}</Note>
      </div>
    </Page>
  );
}
