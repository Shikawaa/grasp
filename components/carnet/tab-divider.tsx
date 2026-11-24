import {
  currentNotebookLink,
  notebookDestinations,
  type NotebookNavigationProps,
} from "./notebook-navigation";
import styles from "./notebook-navigation.module.css";

export function TabDivider({ active, label, links }: NotebookNavigationProps) {
  return (
    <nav aria-label={label} className={styles.tabs} data-notebook-nav="desktop">
      <ul className={styles.tabList}>
        {notebookDestinations.map((destination) => {
          const link = links[destination];
          return (
            <li key={destination}>
              <a
                aria-current={active === destination ? currentNotebookLink(link.href) : undefined}
                className={styles.tabLink}
                data-destination={destination}
                href={link.href}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
