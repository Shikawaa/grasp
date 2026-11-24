import { LibraryBig, NotebookText, Plus } from "lucide-react";
import {
  currentNotebookLink,
  notebookDestinations,
  type NotebookNavigationProps,
} from "./notebook-navigation";
import styles from "./notebook-navigation.module.css";

const icons = { today: NotebookText, themes: LibraryBig, capture: Plus };

export function BottomNav({ active, label, links }: NotebookNavigationProps) {
  return (
    <nav aria-label={label} className={styles.bottomNav} data-notebook-nav="mobile">
      <ul className={styles.bottomList}>
        {notebookDestinations.map((destination) => {
          const Icon = icons[destination];
          const link = links[destination];
          return (
            <li key={destination}>
              <a
                aria-current={active === destination ? currentNotebookLink(link.href) : undefined}
                className={styles.bottomLink}
                href={link.href}
              >
                <Icon aria-hidden="true" className={styles.icon} />
                <span>{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
