// src/pages/Notifications.jsx
import { useState } from "react";
import { X } from "lucide-react";

export default function Notifications() {
  // Example: In a real app, fetch notifications from API or context
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Welcome to the system!", time: "Just now" },
    { id: 2, text: "Your profile was updated.", time: "2 hours ago" },
    { id: 3, text: "New announcement posted.", time: "Yesterday" },
  ]);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-[#0E0648]">Notifications</h1>
      <div className="bg-white rounded-2xl shadow p-4">
        {notifications.length === 0 ? (
          <div className="text-gray-400 text-center py-12">
            No notifications
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {notifications.map((notif) => (
              <li
                key={notif.id}
                className="flex items-start gap-3 py-4 group hover:bg-gray-50 px-2 rounded-lg transition"
              >
                <div className="flex-1">
                  <div className="text-gray-800 text-sm">{notif.text}</div>
                  <div className="text-xs text-gray-400 mt-1">{notif.time}</div>
                </div>
                <button
                  className="ml-2 p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                  title="Delete notification"
                  onClick={() =>
                    setNotifications((prev) =>
                      prev.filter((n) => n.id !== notif.id),
                    )
                  }
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {notifications.length > 0 && (
          <div className="flex justify-end mt-4">
            <button
              className="text-xs text-red-500 hover:underline"
              onClick={() => setNotifications([])}
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
