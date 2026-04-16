// src/pages/Messages.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import Modal from "../components/Modal";
import { Send, Mail, MailOpen, Trash2, RefreshCw } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

export default function Messages() {
  const { showAlert, showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [tab, setTab] = useState("inbox");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    receiverId: "",
    subject: "",
    body: "",
    type: "EMAIL",
  });
  const [users, setUsers] = useState([]);
  const isAdmin = user?.role === "ADMIN";

  const load = useCallback(async () => {
    try {
      let res;
      if (tab === "inbox") {
        res = await api.get("/messages/inbox");
      } else if (isAdmin) {
        res = await api.get(`/messages?senderId=${user?.id}`);
      } else {
        return; // non-admin has no sent endpoint
      }
      const raw = res.data.data ?? res.data;
      setMessages(Array.isArray(raw) ? raw : []);
    } catch (e) {
      console.error(e);
    }
  }, [tab, user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (isAdmin) {
      api
        .get("/profile/users")
        .then((r) => {
          const arr = Array.isArray(r.data.data)
            ? r.data.data
            : Array.isArray(r.data)
              ? r.data
              : [];
          setUsers(arr);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await api.post("/messages", form);
      setModal(false);
      setForm({ receiverId: "", subject: "", body: "", type: "EMAIL" });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to send message");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this message?", "Delete Message");
    if (!ok) return;
    try {
      await api.delete(`/messages/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete message");
    }
  };

  const [resending, setResending] = useState(null);
  const handleResend = async (id) => {
    setResending(id);
    try {
      await api.post(`/messages/${id}/resend`);
      showAlert("Message resent successfully", "success");
      load();
    } catch (e) {
      console.error(e);
      showError("Failed to resend message");
    } finally {
      setResending(null);
    }
  };

  const statusColors = {
    PENDING: "bg-yellow-50 text-yellow-600",
    SENT: "bg-[#E89500]/10 text-[#E89500]",
    DELIVERED: "bg-green-50 text-green-600",
    FAILED: "bg-red-50 text-red-600",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-2">
        <div className="flex gap-2 bg-gray-100 rounded-xl p-0.5">
          {(isAdmin ? ["inbox", "sent"] : ["inbox"]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 sm:px-4 py-2 text-sm rounded-lg capitalize transition-colors ${tab === t ? "bg-white text-gray-800 shadow-sm font-medium" : "text-gray-500 hover:text-gray-700"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] shrink-0"
        >
          <Send size={16} /> Compose
        </button>
      </div>

      <div className="space-y-2">
        {messages.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-400">
            No messages
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-xl shadow-sm p-4 flex items-start gap-3 hover:shadow-md transition-shadow group"
            >
              {(
                tab === "inbox"
                  ? m.sender?.profile?.avatarUrl
                  : m.receiver?.profile?.avatarUrl
              ) ? (
                <img
                  src={
                    tab === "inbox"
                      ? m.sender.profile.avatarUrl
                      : m.receiver.profile.avatarUrl
                  }
                  alt=""
                  className="w-9 h-9 rounded-full object-cover shrink-0 mt-0.5"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5">
                  {tab === "inbox"
                    ? (m.sender?.profile?.fullName || m.sender?.email || "U")[0]
                    : (m.receiver?.profile?.fullName ||
                        m.receiver?.email ||
                        "U")[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium text-gray-800 truncate">
                    {tab === "inbox"
                      ? m.sender?.profile?.fullName || m.sender?.email
                      : m.receiver?.profile?.fullName || m.receiver?.email}
                  </span>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[m.status] || ""}`}
                  >
                    {m.status}
                  </span>
                  <span className="text-[10px] text-gray-400 ml-auto shrink-0">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-700">{m.subject}</p>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                  {m.body}
                </p>
              </div>
              {isAdmin && (
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => handleResend(m.id)}
                    disabled={resending === m.id}
                    className="sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg hover:bg-[#E89500]/10 text-[#E89500] transition-opacity shrink-0 disabled:opacity-50"
                    title="Resend"
                  >
                    <RefreshCw
                      size={16}
                      className={resending === m.id ? "animate-spin" : ""}
                    />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-opacity shrink-0"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title="Compose Message"
      >
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Recipient
            </label>
            {isAdmin && users.length > 0 ? (
              <Select
                value={form.receiverId}
                onChange={(e) =>
                  setForm({ ...form, receiverId: e.target.value })
                }
                required
                placeholder="Select recipient"
                options={users
                  .filter((u) => u.id !== user?.id)
                  .map((u) => ({
                    value: u.id,
                    label: `${u.profile?.fullName || u.email} (${u.role})`,
                  }))}
              />
            ) : (
              <input
                value={form.receiverId}
                onChange={(e) =>
                  setForm({ ...form, receiverId: e.target.value })
                }
                required
                placeholder="User ID"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={[
                { value: "EMAIL", label: "Email" },
                { value: "SMS", label: "SMS" },
                { value: "WHATSAPP", label: "WhatsApp" },
                { value: "PUSH", label: "Push Notification" },
              ]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              required
              rows={4}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            Send Message
          </button>
        </form>
      </Modal>
    </div>
  );
}
