// src/components/Modal.jsx
import { createPortal } from "react-dom";

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}) {
  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return createPortal(
    <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative bg-white w-full ${sizes[size]} rounded-t-2xl sm:rounded-xl shadow-xl max-h-[92vh] sm:max-h-[90vh] overflow-y-auto`}
      >
        <div className="sticky top-0 z-10 bg-white flex items-center justify-between p-3 sm:p-4 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 min-w-9 min-h-9 flex items-center justify-center"
          >
            ✕
          </button>
        </div>
        <div className="p-3 sm:p-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
