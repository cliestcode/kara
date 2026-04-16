// src/pages/Subjects.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";

export default function Subjects() {
  const { showAlert, showConfirm } = useAlert();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === "ADMIN";
  const [subjects, setSubjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({ name: "", code: "", description: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/subjects?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setSubjects(Array.isArray(raw) ? raw : []);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/subjects/${modal.data.id}`, form);
      } else {
        await api.post("/subjects", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showAlert(err.response?.data?.error || "Error", "error");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this subject?", "Delete Subject");
    if (!ok) return;
    try {
      await api.delete(`/subjects/${id}`);
      load();
    } catch (e) {
      showAlert("Error deleting subject", "error");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (r) => <span className="font-medium">{r.name}</span>,
    },
    {
      key: "code",
      label: "Code",
      render: (r) => <span className="text-gray-500">{r.code || "—"}</span>,
    },
    {
      key: "description",
      label: "Description",
      render: (r) => (
        <span className="text-gray-500 truncate max-w-48 block">
          {r.description || "—"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <DataTable
        title="Subjects"
        columns={columns}
        data={subjects}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search subjects..."
        addButton={
          isAdmin && (
            <button
              onClick={() => {
                setForm({ name: "", code: "", description: "" });
                setModal({ open: true, data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
            >
              <Plus size={16} /> Add Subject
            </button>
          )
        }
        actions={
          isAdmin
            ? (row) => (
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setForm({
                        name: row.name,
                        code: row.code || "",
                        description: row.description || "",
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
        title={modal.data ? "Edit Subject" : "New Subject"}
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
              Code
            </label>
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="e.g. MATH101"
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
