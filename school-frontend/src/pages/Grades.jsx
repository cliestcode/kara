// src/pages/Grades.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

export default function Grades() {
  const { showAlert, showConfirm, showError } = useAlert();
  const { user } = useAuth();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({
    studentId: "",
    subject: "",
    exam: "",
    marks: "",
    maxMarks: "",
    remarks: "",
  });
  const [students, setStudents] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/grades?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setGrades(Array.isArray(raw) ? raw : []);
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
    if (user?.role === "ADMIN" || user?.role === "TEACHER") {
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
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        marks: Number(form.marks),
        maxMarks: Number(form.maxMarks),
      };
      if (modal.data) {
        await api.put(`/grades/${modal.data.id}`, payload);
      } else {
        await api.post("/grades", payload);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save grade");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this grade?", "Delete Grade");
    if (!ok) return;
    try {
      await api.delete(`/grades/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete grade");
    }
  };

  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";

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
            {r.student?.user?.profile?.fullName || "Student"}
          </span>
        </div>
      ),
    },
    { key: "subject", label: "Subject" },
    { key: "exam", label: "Exam" },
    {
      key: "marks",
      label: "Marks",
      render: (r) => (
        <span className="font-semibold text-[#E89500]">
          {r.marks}/{r.maxMarks}
        </span>
      ),
    },
    {
      key: "pct",
      label: "%",
      render: (r) => (
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            (r.marks / r.maxMarks) * 100 >= 80
              ? "bg-green-50 text-green-600"
              : (r.marks / r.maxMarks) * 100 >= 50
                ? "bg-yellow-50 text-yellow-600"
                : "bg-red-50 text-red-600"
          }`}
        >
          {((r.marks / r.maxMarks) * 100).toFixed(1)}%
        </span>
      ),
    },
    {
      key: "remarks",
      label: "Remarks",
      render: (r) => (
        <span className="text-gray-400 text-xs">{r.remarks || "—"}</span>
      ),
    },
  ];

  return (
    <div>
      <DataTable
        title="Grades"
        columns={columns}
        data={grades}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search grades..."
        addButton={
          canEdit && (
            <button
              onClick={() => {
                setForm({
                  studentId: "",
                  subject: "",
                  exam: "",
                  marks: "",
                  maxMarks: "100",
                  remarks: "",
                });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600]"
            >
              <Plus size={16} /> Add Grade
            </button>
          )
        }
        actions={
          canEdit
            ? (row) => (
                <div className="flex gap-1 justify-end">
                  <button
                    onClick={() => {
                      setForm({
                        studentId: row.studentId,
                        subject: row.subject,
                        exam: row.exam,
                        marks: String(row.marks),
                        maxMarks: String(row.maxMarks),
                        remarks: row.remarks || "",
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
                </div>
              )
            : undefined
        }
      />

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Grade" : "Add Grade"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Student
            </label>
            <Select
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              required
              placeholder="Select"
              options={students.map((s) => ({
                value: s.id,
                label: s.user?.profile?.fullName || s.enrollmentNo,
              }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                Exam
              </label>
              <input
                value={form.exam}
                onChange={(e) => setForm({ ...form, exam: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Marks
              </label>
              <input
                type="number"
                value={form.marks}
                onChange={(e) => setForm({ ...form, marks: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Marks
              </label>
              <input
                type="number"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Remarks
            </label>
            <input
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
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
