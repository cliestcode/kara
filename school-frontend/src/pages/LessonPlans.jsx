// src/pages/LessonPlans.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Select from "../components/Select";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import { useAuth } from "../contexts/AuthContext";

export default function LessonPlans() {
  const { showAlert, showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({
    classId: "",
    subject: "",
    title: "",
    description: "",
    objectives: "",
    materials: "",
    date: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/lesson-plans?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setPlans(Array.isArray(raw) ? raw : []);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (canEdit) {
      api
        .get("/classes")
        .then((r) => {
          setClasses(
            Array.isArray(r.data.data)
              ? r.data.data
              : Array.isArray(r.data)
                ? r.data
                : [],
          );
        })
        .catch(() => {});
    }
  }, [canEdit]);

  const viewPlan = async (id) => {
    try {
      const res = await api.get(`/lesson-plans/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch {
      showError("Failed to load lesson plan");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/lesson-plans/${modal.data.id}`, form);
      } else {
        await api.post("/lesson-plans", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save lesson plan");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm(
      "Delete this lesson plan?",
      "Delete Lesson Plan",
    );
    if (!ok) return;
    try {
      await api.delete(`/lesson-plans/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete");
    }
  };

  const columns = [
    {
      key: "title",
      label: "Title",
      render: (r) => <span className="font-medium">{r.title}</span>,
    },
    { key: "subject", label: "Subject" },
    {
      key: "class",
      label: "Class",
      render: (r) =>
        r.class
          ? `${r.class.name}${r.class.section ? ` — ${r.class.section}` : ""}`
          : "—",
    },
    {
      key: "teacher",
      label: "Teacher",
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.teacher?.user?.profile?.avatarUrl ? (
            <img
              src={r.teacher.user.profile.avatarUrl}
              alt=""
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-white text-[10px] font-bold">
              {(r.teacher?.user?.profile?.fullName || "T")[0]}
            </div>
          )}
          <span className="font-medium">
            {r.teacher?.user?.profile?.fullName || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (r) => new Date(r.date).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <DataTable
        title="Lesson Plans"
        columns={columns}
        data={plans}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search lesson plans..."
        addButton={
          canEdit ? (
            <button
              onClick={() => {
                setForm({
                  classId: "",
                  subject: "",
                  title: "",
                  description: "",
                  objectives: "",
                  materials: "",
                  date: "",
                });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
            >
              <Plus size={16} /> Add Lesson Plan
            </button>
          ) : null
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewPlan(row.id)}
              className="p-1.5 rounded-lg hover:bg-[#0E0648]/10 text-[#0E0648]"
              title="View"
            >
              <Eye size={15} />
            </button>
            {canEdit && (
              <>
                <button
                  onClick={() => {
                    setForm({
                      classId: row.classId || "",
                      subject: row.subject || "",
                      title: row.title || "",
                      description: row.description || "",
                      objectives: row.objectives || "",
                      materials: row.materials || "",
                      date: row.date ? row.date.slice(0, 10) : "",
                    });
                    setModal({ open: true, data: row });
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#E89500]/10 text-[#E89500]"
                >
                  <Edit size={15} />
                </button>
                <button
                  onClick={() => handleDelete(row.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                >
                  <Trash2 size={15} />
                </button>
              </>
            )}
          </div>
        )}
      />

      {/* View Detail Modal */}
      <Modal
        isOpen={viewModal.open}
        onClose={() => setViewModal({ open: false, data: null })}
        title="Lesson Plan Details"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const p = viewModal.data;
            return (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {p.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {p.subject} —{" "}
                    {p.class
                      ? `${p.class.name}${p.class.section ? ` (${p.class.section})` : ""}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3 pb-2">
                  {p.teacher?.user?.profile?.avatarUrl ? (
                    <img
                      src={p.teacher.user.profile.avatarUrl}
                      alt=""
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-white text-lg font-bold">
                      {(p.teacher?.user?.profile?.fullName || "T")[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-700">
                      {p.teacher?.user?.profile?.fullName || "—"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-400">Date</span>
                    <p className="font-medium text-gray-700">
                      {new Date(p.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {p.description && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {p.description}
                    </p>
                  </div>
                )}
                {p.objectives && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Objectives
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {p.objectives}
                    </p>
                  </div>
                )}
                {p.materials && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Materials
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {p.materials}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Lesson Plan" : "New Lesson Plan"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Class <span className="text-red-500">*</span>
              </label>
              <Select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                placeholder="— Select Class —"
                options={classes.map((c) => ({
                  value: c.id,
                  label: `${c.name}${c.section ? ` — ${c.section}` : ""}`,
                }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Objectives
            </label>
            <textarea
              value={form.objectives}
              onChange={(e) => setForm({ ...form, objectives: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Materials
            </label>
            <textarea
              value={form.materials}
              onChange={(e) => setForm({ ...form, materials: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            {modal.data ? "Update" : "Create"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
