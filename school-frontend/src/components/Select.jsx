// src/components/Select.jsx
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

export default function Select({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  className = "",
  required,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const listRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const selected = options.find((o) => String(o.value) === String(value));

  useEffect(() => {
    if (!open) return;
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      const dropUp = spaceBelow < 220 && rect.top > 220;
      setPos({
        top: dropUp ? rect.top - 4 : rect.bottom + 4,
        left: rect.left,
        width: rect.width,
        dropUp,
      });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (
        !ref.current?.contains(e.target) &&
        !listRef.current?.contains(e.target)
      )
        setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSelect = (val) => {
    onChange({ target: { value: val } });
    setOpen(false);
  };

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex items-center justify-between w-full px-3 py-2 border rounded-xl text-sm text-left transition-all ${
          open
            ? "border-[#E89500] ring-2 ring-[#E89500]/20"
            : "border-gray-200 hover:border-gray-300"
        } ${className}`}
      >
        <span className={selected ? "text-gray-800" : "text-gray-400"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`text-[#E89500] transition-transform duration-200 shrink-0 ml-2 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {required && !value && (
        <input
          tabIndex={-1}
          required
          value=""
          onChange={() => {}}
          className="opacity-0 absolute h-0 w-0"
        />
      )}
      {open &&
        createPortal(
          <div
            ref={listRef}
            className="fixed z-80 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-scale-in"
            style={{
              top: pos.dropUp ? undefined : pos.top,
              bottom: pos.dropUp ? window.innerHeight - pos.top : undefined,
              left: pos.left,
              width: pos.width,
              maxHeight: 220,
            }}
          >
            <div className="overflow-y-auto max-h-55 py-1 scrollbar-thin">
              {options.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-400">
                  No options
                </div>
              ) : (
                options.map((opt) => {
                  const isSelected = String(opt.value) === String(value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                        isSelected
                          ? "bg-[#E89500]/10 text-[#0E0648] font-medium"
                          : "text-gray-700 hover:bg-[#E89500]/5"
                      }`}
                    >
                      <span className="flex-1 truncate">{opt.label}</span>
                      {isSelected && (
                        <Check size={14} className="text-[#E89500] shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
