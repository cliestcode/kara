// src/contexts/AlertContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const AlertContext = createContext(null);

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: {
    bg: "bg-green-50",
    border: "border-green-200",
    icon: "text-green-500",
    title: "text-green-800",
    text: "text-green-700",
    bar: "bg-green-500",
  },
  error: {
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "text-red-500",
    title: "text-red-800",
    text: "text-red-700",
    bar: "bg-red-500",
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "text-amber-500",
    title: "text-amber-800",
    text: "text-amber-700",
    bar: "bg-amber-500",
  },
  info: {
    bg: "bg-[#0E0648]/5",
    border: "border-[#0E0648]/20",
    icon: "text-[#0E0648]",
    title: "text-[#0E0648]",
    text: "text-gray-700",
    bar: "bg-[#0E0648]",
  },
};

export function AlertProvider({ children }) {
  // Remove toast alerts, use modal for all
  const [alertModal, setAlertModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [errorModal, setErrorModal] = useState(null);

  const showAlert = useCallback((message, type = "info", title = null) => {
    setAlertModal({ message, type, title });
  }, []);

  const dismissAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const showConfirm = useCallback((message, title = "Confirm") => {
    return new Promise((resolve) => {
      setConfirm({ message, title, resolve });
    });
  }, []);

  const showError = useCallback((message, title = "Error") => {
    setErrorModal({ message, title });
  }, []);

  const handleConfirm = (result) => {
    confirm?.resolve(result);
    setConfirm(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert, showConfirm, showError }}>
      {children}

      {/* Modal for all alerts */}
      {alertModal &&
        createPortal(
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setAlertModal(null)}
            />
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm animate-scale-in">
              <div className="p-6 text-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${colorMap[alertModal.type]?.bg || colorMap.info.bg}`}
                >
                  {(() => {
                    const Icon = iconMap[alertModal.type] || Info;
                    return (
                      <Icon
                        size={24}
                        className={
                          colorMap[alertModal.type]?.icon || colorMap.info.icon
                        }
                      />
                    );
                  })()}
                </div>
                <h3
                  className={`text-lg font-semibold mb-2 ${colorMap[alertModal.type]?.title || colorMap.info.title}`}
                >
                  {alertModal.title ||
                    alertModal.type.charAt(0).toUpperCase() +
                      alertModal.type.slice(1)}
                </h3>
                <p
                  className={`text-sm ${colorMap[alertModal.type]?.text || colorMap.info.text}`}
                >
                  {alertModal.message}
                </p>
              </div>
              <div className="px-6 pb-6">
                <button
                  onClick={() => setAlertModal(null)}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors ${colorMap[alertModal.type]?.bar || colorMap.info.bar} text-white hover:opacity-90`}
                >
                  OK
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Confirm dialog */}
      {confirm &&
        createPortal(
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => handleConfirm(false)}
            />
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm animate-scale-in">
              <div className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle size={24} className="text-amber-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {confirm.title}
                </h3>
                <p className="text-sm text-gray-500">{confirm.message}</p>
              </div>
              <div className="flex gap-3 px-6 pb-6">
                <button
                  onClick={() => handleConfirm(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirm(true)}
                  className="flex-1 py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600] transition-colors"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Error modal */}
      {errorModal &&
        createPortal(
          <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setErrorModal(null)}
            />
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm animate-scale-in">
              <div className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                  <XCircle size={24} className="text-red-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {errorModal.title}
                </h3>
                <p className="text-sm text-gray-500">{errorModal.message}</p>
              </div>
              <div className="px-6 pb-6">
                <button
                  onClick={() => setErrorModal(null)}
                  className="w-full py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlert must be used within AlertProvider");
  return ctx;
}
