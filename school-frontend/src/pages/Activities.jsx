// src/pages/Activities.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Select from "../components/Select";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import { useAuth } from "../contexts/AuthContext";

export default function Activities() {
  const { showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    studentId: "",
    name: "",
    category: "",
    description: "",
    startDate: "",
    endDate: "",
    achievement: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/activities?page=${page}&search=${search}`);
      const _rawA = res.data.data ?? res.data; setActivities(Array.isArray(_rawA) ? _rawA : []);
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
        .get("/students")
        .then((r) => {
          setStudents(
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

  const viewActivity = async (id) => {
    try {
      const res = await api.get(`/activities/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch {
      showError("Failed to load activity");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/activities/${modal.data.id}`, form);
      } else {
        await api.post("/activities", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save activity");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this activity?", "Delete Activity");
    if (!ok) return;
    try {
      await api.delete(`/activities/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete");
    }
  };

  const columns = [
    {
      key: "student",
      label: "Student",
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.student?.user?.profile?.avatarUrl ? (
            <img
              src={r.student.user.profile.avatarUrl}
              alt=""
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-[10px] font-bold">
              {(r.student?.user?.profile?.fullName || "S")[0]}
            </div>
          )}
          <span className="font-medium">
            {r.student?.user?.profile?.fullName || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "name",
      label: "Activity",
      render: (r) => <span className="font-medium">{r.name}</span>,
    },
    {
      key: "category",
      label: "Category",
      render: (r) => r.category || "—",
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (r) => new Date(r.startDate).toLocaleDateString(),
    },
    {
      key: "achievement",
      label: "Achievement",
      render: (r) => r.achievement || "—",
    },
  ];

  return (
    <div>
      <DataTable
        title="Extracurricular Activities"
        columns={columns}
        data={activities}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search activities..."
        addButton={
          canEdit ? (
            <button
              onClick={() => {
                setForm({
                  studentId: "",
                  name: "",
                  category: "",
                  description: "",
                  startDate: "",
                  endDate: "",
                  achievement: "",
                });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
            >
              <Plus size={16} /> Add Activity
            </button>
          ) : null
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewActivity(row.id)}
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
                      studentId: row.studentId || "",
                      name: row.name || "",
                      category: row.category || "",
                      description: row.description || "",
                      startDate: row.startDate
                        ? row.startDate.slice(0, 10)
                        : "",
                      endDate: row.endDate ? row.endDate.slice(0, 10) : "",
                      achievement: row.achievement || "",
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
        title="Activity Details"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const a = viewModal.data;
            return (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {a.name}
                  </h3>
                  {a.category && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-[#E89500]/10 text-[#E89500]">
                      {a.category}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 pb-2">
                  {a.student?.user?.profile?.avatarUrl ? (
                    <img
                      src={a.student.user.profile.avatarUrl}
                      alt=""
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-lg font-bold">
                      {(a.student?.user?.profile?.fullName || "S")[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-700">
                      {a.student?.user?.profile?.fullName || "—"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {a.student?.enrollmentNo || ""}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-400">Period</span>
                    <p className="font-medium text-gray-700">
                      {new Date(a.startDate).toLocaleDateString()}
                      {a.endDate
                        ? ` — ${new Date(a.endDate).toLocaleDateString()}`
                        : " — Ongoing"}
                    </p>
                  </div>
                </div>
                {a.achievement && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Achievement
                    </p>
                    <p className="text-sm text-gray-700">{a.achievement}</p>
                  </div>
                )}
                {a.description && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {a.description}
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
        title={modal.data ? "Edit Activity" : "New Activity"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Student <span className="text-red-500">*</span>
            </label>
            <Select
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              placeholder="— Select Student —"
              options={students.map((s) => ({
                value: s.id,
                label: `${s.user?.profile?.fullName || s.user?.email} (${s.enrollmentNo})`,
              }))}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Activity Name <span className="text-red-500">*</span>
              </label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Sports, Music, Art"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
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
              Achievement
            </label>
            <input
              value={form.achievement}
              onChange={(e) =>
                setForm({ ...form, achievement: e.target.value })
              }
              placeholder="e.g. Gold Medal, First Place"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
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
