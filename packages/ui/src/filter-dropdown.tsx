"use client";

import clsx from "clsx";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";

interface FilterDropdownProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  placeholderSelect: string;
  icon?: ReactNode;
  placeholderIcon?: ReactNode;
}

const FilterDropdown = ({
  options,
  value,
  onChange,
  placeholder,
  placeholderSelect,
  icon,
  placeholderIcon,
}: FilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(
    function closeOnOutsidePointer() {
      if (!isOpen) return;
      function closeIfOutside(event: PointerEvent) {
        if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) setIsOpen(false);
      }
      document.addEventListener("pointerdown", closeIfOutside);
      return () => document.removeEventListener("pointerdown", closeIfOutside);
    },
    [isOpen],
  );

  const selectedOptionLabel = options.find((option) => option.value === value)?.label;
  const isSelected = !!value;
  function closeOnEscape(event: KeyboardEvent<HTMLButtonElement>) {
    if (isOpen && event.key === "Escape") {
      event.stopPropagation();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        ref={triggerRef}
        onKeyDown={closeOnEscape}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "flex w-full items-center rounded-lg p-3.5 text-left transition-colors",
          isSelected && "bg-primary-100",
          !isSelected && "border border-k-100 text-k-400",
          isOpen && "border-primary-500",
        )}
      >
        {isSelected ? <span className="mr-3">{icon}</span> : <span className="mr-3">{placeholderIcon}</span>}

        <span className="flex-1 text-k-700 typo-sb-9">{placeholder}</span>
        <span className={clsx("flex items-center typo-sb-9", isSelected ? "text-primary" : "text-k-300")}>
          {selectedOptionLabel || placeholderSelect}
          <span className="ml-2 h-5 w-5">
            <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
              <path d="M9 12L15 18L21 12" stroke="#5F6268" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border bg-white shadow-lg">
          <ul>
            {options.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onKeyDown={closeOnEscape}
                  onClick={() => {
                    onChange(option.value);
                    triggerRef.current?.focus();
                    setIsOpen(false);
                  }}
                  className={clsx(
                    "hover:bg-primary-50 w-full px-4 py-2.5 text-left text-gray-700",
                    option.value === value && "bg-primary-100 text-primary-700 typo-sb-9",
                  )}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
export { FilterDropdown };
