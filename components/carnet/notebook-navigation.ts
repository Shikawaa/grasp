export const notebookDestinations = ["today", "themes", "capture"] as const;

export type NotebookDestination = (typeof notebookDestinations)[number];

export type NotebookNavigationProps = {
  active: NotebookDestination;
  label: string;
  links: Readonly<Record<NotebookDestination, { href: string; label: string }>>;
};

export function currentNotebookLink(href: string) {
  return href.startsWith("#") ? "location" : "page";
}
