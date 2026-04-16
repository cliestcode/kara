// src/pages/Announcements.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Pin, Edit, Trash2 } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

export default function Announcements() {
  const { showAlert, showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({
    title: "",
    content: "",
    targetRole: "",
    isPinned: false,
  });

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/announcements?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setAnnouncements(Array.isArray(raw) ? raw : []);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error(e);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, targetRole: form.targetRole || undefined };
      if (modal.data) {
        await api.put(`/announcements/${modal.data.id}`, payload);
      } else {
        await api.post("/announcements", payload);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save announcement");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm(
      "Delete this announcement?",
      "Delete Announcement",
    );
    if (!ok) return;
    try {
      await api.delete(`/announcements/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete announcement");
    }
  };

  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";
  const canDelete = user?.role === "ADMIN";

  // Card view for announcements
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-gray-800">Announcements</h2>
        {canEdit && (
          <button
            onClick={() => {
              setForm({
                title: "",
                content: "",
                targetRole: "",
                isPinned: false,
              });
              setModal({ open: true, data: null });
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600]"
          >
            <Plus size={16} /> New Announcement
          </button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-400">
            No announcements yet
          </div>
        ) : (
          announcements.map((a) => (
            <div
              key={a.id}
              className={`bg-white rounded-2xl shadow-sm p-5 ${a.isPinned ? "border-l-4 border-[#E89500]" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {a.isPinned && <Pin size={14} className="text-[#E89500]" />}
                    <h3 className="text-sm font-semibold text-gray-800">
                      {a.title}
                    </h3>
                    {a.targetRole && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E89500]/10 text-[#E89500]">
                        {a.targetRole}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {a.content}
                  </p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                    <span>{a.author?.profile?.fullName || "Admin"}</span>
                    <span>•</span>
                    <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                {canEdit && (
                  <div className="flex gap-1 ml-3">
                    <button
                      onClick={() => {
                        setForm({
                          title: a.title,
                          content: a.content,
                          targetRole: a.targetRole || "",
                          isPinned: a.isPinned,
                        });
                        setModal({ open: true, data: a });
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#E89500]/10 text-[#E89500]"
                    >
                      <Edit size={15} />
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Prev
          </button>
          <span className="px-4 py-2 text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={!pagination.hasNext}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Announcement" : "New Announcement"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Content
            </label>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
              rows={4}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Audience
              </label>
              <Select
                value={form.targetRole}
                onChange={(e) =>
                  setForm({ ...form, targetRole: e.target.value })
                }
                placeholder="Everyone"
                options={[
                  { value: "STUDENT", label: "Students" },
                  { value: "TEACHER", label: "Teachers" },
                  { value: "PARENT", label: "Parents" },
                ]}
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPinned}
                  onChange={(e) =>
                    setForm({ ...form, isPinned: e.target.checked })
                  }
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Pin Announcement</span>
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            {modal.data ? "Update" : "Publish"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
