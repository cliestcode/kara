// src/pages/Classes.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import { useAuth } from "../contexts/AuthContext";
import Select from "../components/Select";

export default function Classes() {
  const { showAlert, showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({ name: "", section: "", teacherId: "" });
  const [teachers, setTeachers] = useState([]);
  const [viewModal, setViewModal] = useState({ open: false, data: null });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/classes?page=${page}&search=${search}`);
      const arr = Array.isArray(res.data.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
      setClasses(arr);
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
    if (isAdmin) {
      api
        .get("/teachers")
        .then((r) => {
          const arr = Array.isArray(r.data.data)
            ? r.data.data
            : Array.isArray(r.data)
              ? r.data
              : [];
          setTeachers(arr);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const viewClass = async (id) => {
    try {
      const res = await api.get(`/classes/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch (e) {
      showError("Failed to load class details");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/classes/${modal.data.id}`, form);
      } else {
        await api.post("/classes", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save class");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this class?", "Delete Class");
    if (!ok) return;
    try {
      await api.delete(`/classes/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete class");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Class Name",
      render: (r) => <span className="font-medium">{r.name}</span>,
    },
    { key: "section", label: "Section", render: (r) => r.section || "—" },
    {
      key: "teacher",
      label: "Teacher",
      render: (r) => r.teacher?.user?.profile?.fullName || "—",
    },
    {
      key: "students",
      label: "Students",
      render: (r) => r._count?.students ?? r.students?.length ?? 0,
    },
  ];

  return (
    <div>
      <DataTable
        title={isAdmin ? "Classes" : "My Classes"}
        columns={columns}
        data={classes}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search classes..."
        addButton={
          isAdmin ? (
            <button
              onClick={() => {
                setForm({ name: "", section: "", teacherId: "" });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
            >
              <Plus size={16} /> Add Class
            </button>
          ) : null
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewClass(row.id)}
              className="p-1.5 rounded-lg hover:bg-[#0E0648]/10 text-[#0E0648]"
              title="View Details"
            >
              <Eye size={15} />
            </button>
            {isAdmin && (
              <>
                <button
                  onClick={() => {
                    setForm({
                      name: row.name,
                      section: row.section || "",
                      teacherId: row.teacherId || "",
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

      {/* View Class Detail Modal */}
      <Modal
        isOpen={viewModal.open}
        onClose={() => setViewModal({ open: false, data: null })}
        title="Class Details"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const c = viewModal.data;
            return (
              <div className="space-y-5">
                {/* Header */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {c.name} {c.section ? `— ${c.section}` : ""}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Teacher:{" "}
                    <span className="font-medium text-gray-700">
                      {c.teacher?.user?.profile?.fullName || "Not assigned"}
                    </span>
                  </p>
                </div>

                {/* Student List */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Students ({c.students?.length || 0})
                  </p>
                  {c.students?.length > 0 ? (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {c.students.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50"
                        >
                          {s.user?.profile?.avatarUrl ? (
                            <img
                              src={s.user.profile.avatarUrl}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-xs font-bold">
                              {(s.user?.profile?.fullName || "S")[0]}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">
                              {s.user?.profile?.fullName || s.user?.email}
                            </p>
                            <p className="text-xs text-gray-400">
                              ID: {s.enrollmentNo}
                            </p>
                          </div>
                          <span className="text-xs text-gray-400">
                            {s.user?.email}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">
                      No students in this class
                    </p>
                  )}
                </div>
              </div>
            );
          })()}
      </Modal>

      {/* Create/Edit Modal (Admin only) */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Class" : "Add Class"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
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
              Section
            </label>
            <input
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign Teacher
            </label>
            <Select
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              placeholder="— Select Teacher —"
              options={teachers.map((t) => ({
                value: t.id,
                label: `${t.user?.profile?.fullName || t.user?.email} (${t.employeeId})`,
              }))}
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
