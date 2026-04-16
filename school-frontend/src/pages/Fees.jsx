// src/pages/Fees.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, DollarSign } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

const statusColors = {
  PAID: "bg-green-50 text-green-600",
  PARTIAL: "bg-yellow-50 text-yellow-600",
  UNPAID: "bg-red-50 text-red-600",
  OVERDUE: "bg-red-100 text-red-700",
};

export default function Fees() {
  const { showAlert, showError } = useAlert();
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, type: null, data: null });
  const [form, setForm] = useState({
    studentId: "",
    description: "",
    amount: "",
    dueDate: "",
    termId: "",
  });
  const [payForm, setPayForm] = useState({ amount: "" });
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/fees?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setFees(Array.isArray(raw) ? raw : []);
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
    if (user?.role === "ADMIN") {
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
      api
        .get("/fees/summary")
        .then((r) => setSummary(r.data))
        .catch(() => {});
    }
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/fees", { ...form, amount: Number(form.amount) });
      setModal({ open: false, type: null, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to create fee");
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/fees/${modal.data.id}/pay`, {
        amount: Number(payForm.amount),
      });
      setModal({ open: false, type: null, data: null });
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Payment failed");
    }
  };

  const columns = [
    {
      key: "student",
      label: "Student",
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-white text-[10px] font-bold">
            {(r.student?.user?.profile?.fullName || "S")[0]}
          </div>
          <span className="font-medium">
            {r.student?.user?.profile?.fullName || "Student"}
          </span>
        </div>
      ),
    },
    { key: "description", label: "Description" },
    {
      key: "amount",
      label: "Amount",
      render: (r) => <span className="font-semibold">${r.amount}</span>,
    },
    {
      key: "paid",
      label: "Paid",
      render: (r) => <span className="text-green-600">${r.paidAmount}</span>,
    },
    {
      key: "balance",
      label: "Balance",
      render: (r) => (
        <span className="text-red-500">${r.amount - r.paidAmount}</span>
      ),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (r) => new Date(r.dueDate).toLocaleDateString(),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[r.status] || "bg-gray-50"}`}
        >
          {r.status}
        </span>
      ),
    },
  ];

  return (
    <div>
      {/* Summary cards */}
      {user?.role === "ADMIN" && summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: "Total Fees",
              value: `$${summary.totalAmount || 0}`,
              color: "text-gray-800",
            },
            {
              label: "Collected",
              value: `$${summary.collectedAmount || 0}`,
              color: "text-green-600",
            },
            {
              label: "Pending",
              value: `$${summary.pendingAmount || 0}`,
              color: "text-yellow-600",
            },
            {
              label: "Overdue",
              value: summary.overdueCount || 0,
              color: "text-red-600",
            },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      <DataTable
        title="Payment / Fees"
        columns={columns}
        data={fees}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search fees..."
        addButton={
          user?.role === "ADMIN" && (
            <button
              onClick={() => {
                setForm({
                  studentId: "",
                  description: "",
                  amount: "",
                  dueDate: "",
                  termId: "",
                });
                setModal({ open: true, type: "create", data: null });
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600]"
            >
              <Plus size={16} /> Add Fee
            </button>
          )
        }
        actions={(row) =>
          row.status !== "PAID" && user?.role === "ADMIN" ? (
            <button
              onClick={() => {
                setPayForm({ amount: String(row.amount - row.paidAmount) });
                setModal({ open: true, type: "pay", data: row });
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 text-xs font-medium rounded-lg hover:bg-green-100"
            >
              <DollarSign size={13} /> Pay
            </button>
          ) : null
        }
      />

      {/* Create Fee Modal */}
      <Modal
        isOpen={modal.open && modal.type === "create"}
        onClose={() => setModal({ open: false, type: null, data: null })}
        title="Create Fee"
      >
        <form onSubmit={handleCreate} className="space-y-4">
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            Create
          </button>
        </form>
      </Modal>

      {/* Pay Fee Modal */}
      <Modal
        isOpen={modal.open && modal.type === "pay"}
        onClose={() => setModal({ open: false, type: null, data: null })}
        title="Record Payment"
      >
        <form onSubmit={handlePayment} className="space-y-4">
          <p className="text-sm text-gray-600">
            Balance:{" "}
            <strong>
              ${modal.data ? modal.data.amount - modal.data.paidAmount : 0}
            </strong>
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Amount ($)
            </label>
            <input
              type="number"
              value={payForm.amount}
              onChange={(e) => setPayForm({ amount: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700"
          >
            Record Payment
          </button>
        </form>
      </Modal>
    </div>
  );
}
