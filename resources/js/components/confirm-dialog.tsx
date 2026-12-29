import { AlertTriangle } from "lucide-react";
import VillagePortal from "@/components/village-portal";
import { HoldToConfirmButton } from "@/components/motion-primitives";

type ConfirmDialogProps = {
    open: boolean;
    title?: string;
    description: string;
    confirmLabel?: string;
    processing?: boolean;
    requireHold?: boolean;
    onConfirm: () => void;
    onOpenChange: (open: boolean) => void;
};

export function ConfirmDialog({
    open,
    title = "Konfirmasi Hapus Data",
    description,
    confirmLabel = "Tahan untuk Hapus",
    processing = false,
    requireHold = true,
    onConfirm,
    onOpenChange,
}: ConfirmDialogProps) {
    if (!open) return null;

    return (
        <VillagePortal>
        <div
            className="village-modal-backdrop fixed inset-0 z-[999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={(event) => {
                if (!processing && event.target === event.currentTarget) {
                    onOpenChange(false);
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                className="village-modal-panel w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-text shadow-xl"
            >
                <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
                        <AlertTriangle className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-text">{title}</h3>
                        <p className="mt-1 text-sm text-muted">{description}</p>
                        {requireHold && (
                            <p className="mt-2 text-xs text-muted">
                                Tekan dan tahan tombol merah selama 1 detik untuk
                                mencegah penghapusan tidak sengaja.
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => onOpenChange(false)}
                        className="min-h-11 rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-medium text-text transition hover:opacity-90 active:scale-95 disabled:opacity-50"
                    >
                        Batal
                    </button>
                    {requireHold ? (
                        <HoldToConfirmButton
                            label={confirmLabel}
                            holdingLabel="Menahan..."
                            processingLabel="Menghapus..."
                            processing={processing}
                            onConfirm={onConfirm}
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                        />
                    ) : (
                        <button
                            type="button"
                            disabled={processing}
                            onClick={onConfirm}
                            className="min-h-11 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95 disabled:opacity-50"
                        >
                            {processing ? "Menghapus..." : confirmLabel}
                        </button>
                    )}
                </div>
            </div>
        </div>
        </VillagePortal>
    );
}
