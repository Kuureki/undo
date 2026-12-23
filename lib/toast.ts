export type ToastKind = "info" | "accent" | "error";

export interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}
