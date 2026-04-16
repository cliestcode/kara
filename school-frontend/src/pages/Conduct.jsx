// src/pages/Conduct.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import Select from "../components/Select";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import { useAuth } from "../contexts/AuthContext";

const TYPE_COLORS = {
  POSITIVE: "bg-green-100 text-green-700",
  NEGATIVE: "bg-red-100 text-red-700",
  NEUTRAL: "bg-gray-100 text-gray-600",
};

export default function Conduct() {
  const { showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    studentId: "",
    type: "NEUTRAL",
    title: "",
    description: "",
    date: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/conducts?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setRecords(Array.isArray(raw) ? raw : []);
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

  const viewRecord = async (id) => {
    try {
      const res = await api.get(`/conducts/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch {
      showError("Failed to load conduct record");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/conducts/${modal.data.id}`, form);
      } else {
        await api.post("/conducts", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save conduct record");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm(
      "Delete this conduct record?",
      "Delete Conduct Record",
    );
    if (!ok) return;
    try {
      await api.delete(`/conducts/${id}`);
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
      key: "type",
      label: "Type",
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[r.type] || ""}`}
        >
          {r.type}
        </span>
      ),
    },
    {
      key: "title",
      label: "Title",
      render: (r) => <span className="font-medium">{r.title}</span>,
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
        title="Student Conduct"
        columns={columns}
        data={records}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search conduct records..."
        addButton={
          canEdit ? (
            <button
              onClick={() => {
                setForm({
                  studentId: "",
                  type: "NEUTRAL",
                  title: "",
                  description: "",
                  date: "",
                });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
            >
              <Plus size={16} /> Add Record
            </button>
          ) : null
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewRecord(row.id)}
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
                      type: row.type || "NEUTRAL",
                      title: row.title || "",
                      description: row.description || "",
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
        title="Conduct Record"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const c = viewModal.data;
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {c.title}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${TYPE_COLORS[c.type] || ""}`}
                  >
                    {c.type}
                  </span>
                </div>
                <div className="flex items-center gap-3 pb-2">
                  {c.student?.user?.profile?.avatarUrl ? (
                    <img
                      src={c.student.user.profile.avatarUrl}
                      alt=""
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-lg font-bold">
                      {(c.student?.user?.profile?.fullName || "S")[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-700">
                      {c.student?.user?.profile?.fullName || "—"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {c.student?.enrollmentNo || ""}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-400">Date</span>
                    <p className="font-medium text-gray-700">
                      {new Date(c.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {c.description && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {c.description}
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
        title={modal.data ? "Edit Conduct Record" : "New Conduct Record"}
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
                Type <span className="text-red-500">*</span>
              </label>
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                options={[
                  { value: "POSITIVE", label: "Positive" },
                  { value: "NEGATIVE", label: "Negative" },
                  { value: "NEUTRAL", label: "Neutral" },
                ]}
              />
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
          </div>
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
