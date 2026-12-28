"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AdminIcon } from "./admin-icon";
export function AdminModal({ open, onClose, title, children, drawer = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog ref={ref} className={drawer ? "adm-dialog adm-dialog-drawer" : "adm-dialog"} onCancel={event => { event.preventDefault(); onClose(); }} onClose={onClose}>
    <div className="adm-dialog-head"><h2>{title}</h2><button type="button" className="adm-icon-button" onClick={onClose} aria-label="Close"><AdminIcon name="close" /></button></div>{children}
  </dialog>;
}
export function AdminDrawer(props: Omit<Parameters<typeof AdminModal>[0], "drawer">) { return <AdminModal {...props} drawer />; }
export function AdminConfirmationDialog({ onConfirm, ...props }: Omit<Parameters<typeof AdminModal>[0], "children"> & { onConfirm: () => void }) {
  return <AdminModal {...props}><div className="adm-dialog-actions"><button type="button" onClick={props.onClose}>Cancel</button><button className="adm-button" type="button" onClick={onConfirm}>Confirm</button></div></AdminModal>;
}

