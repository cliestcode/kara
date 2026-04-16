// src/pages/Teachers.jsx
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Edit, Trash2, Camera, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";

export default function Teachers() {
  const { showAlert, showConfirm, showError } = useAlert();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({
    email: "",
    fullName: "",
    password: "",
    employeeId: "",
    subject: "",
    dateOfBirth: "",
    nrcNumber: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const photoRef = useRef(null);
  const [viewModal, setViewModal] = useState({ open: false, data: null });

  const isOver18 = useMemo(() => {
    if (!form.dateOfBirth) return false;
    const age =
      (Date.now() - new Date(form.dateOfBirth).getTime()) /
      (365.25 * 24 * 60 * 60 * 1000);
    return age >= 18;
  }, [form.dateOfBirth]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/teachers?page=${page}&search=${search}`);
      setTeachers(
        Array.isArray(res.data.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [],
      );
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
        const fd = new FormData();
        if (photoFile) fd.append("avatar", photoFile);
        fd.append("fullName", form.fullName);
        fd.append("email", form.email);
        fd.append("employeeId", form.employeeId);
        if (form.subject) fd.append("subject", form.subject);
        if (form.dateOfBirth) fd.append("dateOfBirth", form.dateOfBirth);
        fd.append("nrcNumber", form.nrcNumber);
        await api.put(`/teachers/${modal.data.id}`, fd);
      } else {
        if (!photoFile) {
          showError("Please upload a passport photo");
          return;
        }
        const fd = new FormData();
        fd.append("avatar", photoFile);
        fd.append("email", form.email);
        fd.append("password", form.password);
        fd.append("fullName", form.fullName);
        fd.append("employeeId", form.employeeId);
        if (form.subject) fd.append("subject", form.subject);
        if (form.dateOfBirth) fd.append("dateOfBirth", form.dateOfBirth);
        if (form.nrcNumber) fd.append("nrcNumber", form.nrcNumber);
        await api.post("/teachers", fd);
      }
      setModal({ open: false, data: null });
      setPhotoFile(null);
      setPhotoPreview(null);
      load();
    } catch (err) {
      showError(err.response?.data?.error || "Failed to save teacher");
    }
  };

  const viewTeacher = async (id) => {
    try {
      const res = await api.get(`/teachers/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch (e) {
      showError("Failed to load teacher details");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this teacher?", "Delete Teacher");
    if (!ok) return;
    try {
      await api.delete(`/teachers/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete teacher");
    }
  };

  const columns = [
    {
      key: "photo",
      label: "Photo",
      render: (r) =>
        r.user?.profile?.avatarUrl ? (
          <img
            src={r.user.profile.avatarUrl}
            alt=""
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-white text-xs font-bold">
            {(r.user?.profile?.fullName || "T")[0]}
          </div>
        ),
    },
    {
      key: "name",
      label: "Name",
      render: (r) => (
        <span className="font-medium">
          {r.user?.profile?.fullName || r.user?.email}
        </span>
      ),
    },
    { key: "employeeId", label: "Employee ID" },
    { key: "subject", label: "Subject", render: (r) => r.subject || "—" },
    { key: "email", label: "Email", render: (r) => r.user?.email },
  ];

  return (
    <div>
      <DataTable
        title="Teachers"
        columns={columns}
        data={teachers}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search teachers..."
        addButton={
          <button
            onClick={() => {
              setForm({
                email: "",
                fullName: "",
                password: "",
                employeeId: "",
                subject: "",
                dateOfBirth: "",
                nrcNumber: "",
              });
              setPhotoFile(null);
              setPhotoPreview(null);
              setModal({ open: true, data: null });
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
          >
            <Plus size={16} /> Add Teacher
          </button>
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewTeacher(row.id)}
              className="p-1.5 rounded-lg hover:bg-[#0E0648]/10 text-[#0E0648]"
              title="View Details"
            >
              <Eye size={15} />
            </button>
            <button
              onClick={() => {
                const p = row.user?.profile;
                setForm({
                  email: row.user?.email || "",
                  fullName: p?.fullName || "",
                  password: "",
                  employeeId: row.employeeId,
                  subject: row.subject || "",
                  dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
                  nrcNumber: p?.nrcNumber || "",
                });
                setPhotoFile(null);
                setPhotoPreview(p?.avatarUrl || null);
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
        )}
      />

      {/* View Detail Modal */}
      <Modal
        isOpen={viewModal.open}
        onClose={() => setViewModal({ open: false, data: null })}
        title="Teacher Details"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const t = viewModal.data;
            const p = t.user?.profile;
            return (
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center gap-4">
                  {p?.avatarUrl ? (
                    <img
                      src={p.avatarUrl}
                      alt=""
                      className="w-20 h-24 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-20 h-24 rounded-xl bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-white text-2xl font-bold">
                      {(p?.fullName || "T")[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {p?.fullName}
                    </h3>
                    <p className="text-sm text-gray-500">{t.user?.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        EID: {t.employeeId}
                      </span>
                      <span className="px-2 py-0.5 bg-[#0E0648]/10 text-[#0E0648] text-xs font-medium rounded-full">
                        Teacher
                      </span>
                    </div>
                  </div>
                </div>

                {/* Personal Information */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Personal Information
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Full Name
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.fullName || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Email
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t.user?.email || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Date of Birth
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.dateOfBirth
                          ? new Date(p.dateOfBirth).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Gender
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.gender || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Phone
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.phone || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        NRC Number
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.nrcNumber || "—"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Address
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {p?.address || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Professional Information
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Employee ID
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t.employeeId}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Subject
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t.subject || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Joined On
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t.createdAt
                          ? new Date(t.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Assigned Classes */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Assigned Classes
                  </p>
                  {t.classes?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {t.classes.map((c) => (
                        <span
                          key={c.id}
                          className="px-3 py-1 bg-[#0E0648]/5 text-[#0E0648] text-xs font-medium rounded-full"
                        >
                          {c.name} {c.section || ""}
                          {c.students && (
                            <span className="text-gray-400 ml-1">
                              ({c.students.length} students)
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">No classes assigned</p>
                  )}
                </div>

                {/* Account Info */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Account
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Status
                      </p>
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${t.user?.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {t.user?.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Account Created
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t.user?.createdAt
                          ? new Date(t.user.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
      </Modal>

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Teacher" : "Add Teacher"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Passport Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Passport Photo{" "}
              {!modal.data && <span className="text-red-400">*</span>}
            </label>
            <div className="flex items-center gap-4">
              <div
                onClick={() => photoRef.current?.click()}
                className="relative w-20 h-24 rounded-xl overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 hover:border-[#E89500] flex items-center justify-center cursor-pointer transition-colors group"
              >
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera
                    size={24}
                    className="text-gray-400 group-hover:text-[#E89500] transition-colors"
                  />
                )}
              </div>
              <div className="text-xs text-gray-500">
                <p className="font-medium text-gray-700">
                  {photoFile
                    ? photoFile.name
                    : modal.data
                      ? "Click to change"
                      : "Click to upload"}
                </p>
                <p className="mt-0.5">JPEG, PNG or WebP &bull; Max 5MB</p>
                <p>Passport size for ID card</p>
              </div>
              <input
                ref={photoRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setPhotoFile(f);
                    setPhotoPreview(URL.createObjectURL(f));
                  }
                }}
                className="hidden"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          {!modal.data && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) =>
                setForm({
                  ...form,
                  dateOfBirth: e.target.value,
                  nrcNumber: modal.data ? form.nrcNumber : "",
                })
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          {(isOver18 || (modal.data && form.nrcNumber)) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NRC Number{" "}
                {isOver18 && !modal.data && (
                  <span className="text-red-400">*</span>
                )}
              </label>
              <input
                value={form.nrcNumber}
                onChange={(e) =>
                  setForm({ ...form, nrcNumber: e.target.value })
                }
                required={isOver18 && !modal.data}
                placeholder="e.g. 123456/78/1"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
              <p className="text-[10px] text-gray-400 mt-0.5">
                Required for users 18 years and above
              </p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee ID
            </label>
            <input
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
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
