import type { ComponentPropsWithRef, ReactNode } from "react";
import clsx from "clsx";
import { Highlight } from "@/components/carnet/highlight";
import type { TapeTone } from "@/components/carnet/tape";
import styles from "@/components/carnet/secondary-action.module.css";

export type SecondaryActionState = "focus" | "hover" | "pressed" | "rest";

export function SecondaryAction({
  accent,
  children,
  className,
  state = "rest",
  ...props
}: {
  accent?: TapeTone;
  children: ReactNode;
  state?: SecondaryActionState;
} & Omit<ComponentPropsWithRef<"button">, "children">) {
  return (
    <button
      {...props}
      className={clsx(styles.action, accent && styles.accented, className)}
      data-state={state}
      type={props.type ?? "button"}
    >
      {accent ? <span><Highlight tone={accent}>{children}</Highlight></span> : children}
    </button>
  );
}
