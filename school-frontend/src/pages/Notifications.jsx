import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, Bell } from "lucide-react";
import api from "../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem("dismissed_notifs") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    api.get("/notifications")
      .then((res) => {
        const items = res.data.items || [];
        setNotifications(items.filter((n) => !dismissed.includes(n.id)));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const dismiss = (id) => {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem("dismissed_notifs", JSON.stringify(next));
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    const ids = notifications.map((n) => n.id);
    const next = [...dismissed, ...ids];
    setDismissed(next);
    localStorage.setItem("dismissed_notifs", JSON.stringify(next));
    setNotifications([]);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#0E0648]">Notifications</h1>
        {notifications.length > 0 && (
          <button
            onClick={clearAll}
            className="text-sm text-red-500 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow p-4">
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-gray-400 gap-2">
            <Bell size={32} className="opacity-30" />
            <p className="text-sm">You're all caught up!</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {notifications.map((notif) => (
              <li
                key={notif.id}
                className="flex items-start gap-3 py-4 group hover:bg-gray-50 px-2 rounded-lg transition"
              >
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800">{notif.title}</div>
                  {notif.body && (
                    <div className="text-xs text-gray-500 mt-0.5">{notif.body}</div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(notif.createdAt).toLocaleDateString("en-ZM", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </div>
                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="mt-1 inline-block text-xs text-[#E89500] hover:underline"
                    >
                      View →
                    </Link>
                  )}
                </div>
                <button
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                  title="Dismiss"
                  onClick={() => dismiss(notif.id)}
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
