import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type VillageSelectOption = {
    value: string;
    label: string;
};

type VillageSelectProps = {
    name?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    options: VillageSelectOption[];
    placeholder?: string;
    ariaLabel?: string;
    className?: string;
};

export default function VillageSelect({
    name,
    value,
    defaultValue = "",
    onChange,
    options,
    placeholder = "Pilih opsi",
    ariaLabel,
    className = "",
}: VillageSelectProps) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const currentValue = isControlled ? value : internalValue;
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const selected = options.find((opt) => opt.value === currentValue);

    useEffect(() => {
        if (!open) return;

        const handleOutsideClick = (event: MouseEvent) => {
            if (
                rootRef.current &&
                !rootRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const handleSelect = (nextValue: string) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }
        onChange?.(nextValue);
        setOpen(false);
    };

    return (
        <div
            ref={rootRef}
            className={`relative w-full ${className}`.trim()}
        >
            {name && (
                <input type="hidden" name={name} value={currentValue} />
            )}

            <button
                type="button"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-left text-sm font-medium text-text transition hover:border-accent/60 focus:border-accent focus:outline-none"
            >
                <span className="truncate">
                    {selected ? selected.label : placeholder}
                </span>
                <ChevronDown
                    aria-hidden="true"
                    className={`size-4 shrink-0 text-muted transition-transform duration-200 ${
                        open ? "rotate-180 text-accent" : ""
                    }`}
                />
            </button>

            {open && (
                <ul
                    role="listbox"
                    className="absolute right-0 left-0 z-[120] mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl"
                >
                    {options.map((opt) => {
                        const isActive = opt.value === currentValue;
                        return (
                            <li key={opt.value} role="option" aria-selected={isActive}>
                                <button
                                    type="button"
                                    onClick={() => handleSelect(opt.value)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                                        isActive
                                            ? "bg-accent/15 font-semibold text-accent"
                                            : "text-text hover:bg-elevated"
                                    }`}
                                >
                                    <span className="truncate">{opt.label}</span>
                                    {isActive && (
                                        <Check
                                            aria-hidden="true"
                                            className="size-4 shrink-0 text-accent"
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
