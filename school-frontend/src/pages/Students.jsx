// src/pages/Students.jsx
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Plus, Edit, Trash2, Camera, Eye } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

function Students() {
  const navigate = useNavigate();
  const { showAlert, showConfirm, showError } = useAlert();
  const [missingFieldsModal, setMissingFieldsModal] = useState({
    open: false,
    fields: [],
    message: "",
  });
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({
    email: "",
    fullName: "",
    password: "",
    enrollmentNo: "",
    classId: "",
    dateOfBirth: "",
    nrcNumber: "",
    phone: "",
    parentFullName: "",
    parentPhone: "",
    grade: "",
    examNumber: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const photoRef = useRef(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [idCardPreview, setIdCardPreview] = useState(null);
  const [idCardLoading, setIdCardLoading] = useState(false);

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
      const res = await api.get(`/students?page=${page}&search=${search}`);
      const raw = res.data.data ?? res.data;
      setStudents(Array.isArray(raw) ? raw : []);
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
    api
      .get("/classes")
      .then((r) => {
        const arr = Array.isArray(r.data.data)
          ? r.data.data
          : Array.isArray(r.data)
            ? r.data
            : [];
        setClasses(arr);
      })
      .catch(() => setClasses([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        const fd = new FormData();
        if (photoFile) fd.append("avatar", photoFile);
        fd.append("fullName", form.fullName);
        fd.append("email", form.email);
        fd.append("enrollmentNo", form.enrollmentNo);
        if (form.classId) fd.append("classId", form.classId);
        if (form.dateOfBirth) fd.append("dateOfBirth", form.dateOfBirth);
        fd.append("nrcNumber", form.nrcNumber);
        if (form.phone) fd.append("phone", form.phone);
        if (form.parentFullName)
          fd.append("parentFullName", form.parentFullName);
        if (form.parentPhone) fd.append("parentPhone", form.parentPhone);
        fd.append("grade", form.grade);
        fd.append("examNumber", form.examNumber);
        await api.put(`/students/${modal.data.id}`, fd);
      } else {
        // CREATE student logic
        if (!photoFile) {
          showError("Passport photo is required");
          return;
        }
        const fd = new FormData();
        fd.append("avatar", photoFile);
        fd.append("fullName", form.fullName);
        fd.append("email", form.email);
        fd.append("password", form.password);
        fd.append("enrollmentNo", form.enrollmentNo);
        if (form.classId) fd.append("classId", form.classId);
        if (form.dateOfBirth) fd.append("dateOfBirth", form.dateOfBirth);
        if (form.nrcNumber) fd.append("nrcNumber", form.nrcNumber);
        if (form.parentFullName)
          fd.append("parentFullName", form.parentFullName);
        if (form.parentPhone) fd.append("parentPhone", form.parentPhone);
        if (form.grade) fd.append("grade", form.grade);
        if (form.examNumber) fd.append("examNumber", form.examNumber);
        await api.post("/students", fd);
      }
      setModal({ open: false, data: null });
      setForm({
        email: "",
        fullName: "",
        password: "",
        enrollmentNo: "",
        classId: "",
        dateOfBirth: "",
        nrcNumber: "",
        phone: "",
        parentFullName: "",
        parentPhone: "",
        grade: "",
        examNumber: "",
      });
      setPhotoFile(null);
      setPhotoPreview(null);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to submit form");
    }
  };
  const handleDelete = async (id) => {
    const ok = await showConfirm("Delete this student?", "Delete Student");
    if (!ok) return;
    try {
      await api.delete(`/students/${id}`);
      load();
    } catch (e) {
      showError(e.response?.data?.error || "Failed to delete student");
    }
  };

  const viewStudent = async (id) => {
    try {
      const res = await api.get(`/students/${id}`);
      setViewModal({ open: true, data: res.data });
    } catch (e) {
      showError("Failed to load student details");
    }
  };

  const openEdit = (s) => {
    const p = s.user?.profile;
    setForm({
      email: s.user?.email || "",
      fullName: p?.fullName || "",
      password: "",
      enrollmentNo: s.enrollmentNo,
      classId: s.classId || "",
      dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
      nrcNumber: p?.nrcNumber || "",
      phone: p?.phone || "",
      parentFullName: s.parent?.profile?.fullName || "",
      parentPhone: s.parent?.profile?.phone || "",
      grade: s.grade != null ? String(s.grade) : "",
      examNumber: s.examNumber || "",
    });
    setPhotoFile(null);
    setPhotoPreview(p?.avatarUrl || null);
    setModal({ open: true, data: s });
  };

  const openNew = () => {
    setForm({
      email: "",
      fullName: "",
      password: "",
      enrollmentNo: "",
      classId: "",
      dateOfBirth: "",
      nrcNumber: "",
      parentFullName: "",
      parentPhone: "",
      grade: "",
      examNumber: "",
    });
    setPhotoFile(null);
    setPhotoPreview(null);
    setModal({ open: true, data: null });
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
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-xs font-bold">
            {(r.user?.profile?.fullName || "S")[0]}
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
    {
      key: "enrollmentNo",
      label: "ID Number",
      render: (r) => (
        <span className="text-gray-500">ID: {r.enrollmentNo}</span>
      ),
    },
    {
      key: "class",
      label: "Class",
      render: (r) =>
        r.class ? `${r.class.name} ${r.class.section || ""}` : "—",
    },
    {
      key: "parent",
      label: "Parent",
      render: (r) => r.parent?.profile?.fullName || "—",
    },
    { key: "email", label: "Email", render: (r) => r.user?.email },
  ];

  return (
    <div>
      <DataTable
        title="Students"
        columns={columns}
        data={Array.isArray(students) ? students : []}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        onSearch={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search students..."
        addButton={
          <button
            onClick={openNew}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
          >
            <Plus size={16} /> Add Student
          </button>
        }
        actions={(row) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => viewStudent(row.id)}
              className="p-1.5 rounded-lg hover:bg-[#0E0648]/10 text-[#0E0648]"
              title="View Details"
            >
              <Eye size={15} />
            </button>
            <button
              onClick={() => openEdit(row)}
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

      {/* Missing Fields Modal */}
      <Modal
        isOpen={missingFieldsModal.open}
        onClose={() =>
          setMissingFieldsModal({ open: false, fields: [], message: "" })
        }
        title="Missing Information"
        size="sm"
      >
        <div className="space-y-3">
          {missingFieldsModal.message && (
            <div className="text-red-600 font-medium text-sm">
              {missingFieldsModal.message}
            </div>
          )}
          {missingFieldsModal.fields.length > 0 && (
            <ul className="list-disc pl-5 text-sm text-gray-700">
              {missingFieldsModal.fields.map((f) => (
                <li key={f.field} className="mb-1">
                  <span className="font-semibold">{f.field}:</span>{" "}
                  {f.url ? (
                    f.url.startsWith("/school") ? (
                      <button
                        type="button"
                        className="text-blue-600 underline hover:text-blue-800 bg-transparent border-none p-0 ml-1"
                        onClick={() => {
                          setMissingFieldsModal({
                            open: false,
                            fields: [],
                            message: "",
                          });
                          navigate("/school-settings");
                        }}
                      >
                        Edit
                      </button>
                    ) : f.url.startsWith("/") ? (
                      <button
                        type="button"
                        className="text-blue-600 underline hover:text-blue-800 bg-transparent border-none p-0 ml-1"
                        onClick={() => {
                          setMissingFieldsModal({
                            open: false,
                            fields: [],
                            message: "",
                          });
                          navigate(f.url);
                        }}
                      >
                        Edit
                      </button>
                    ) : (
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
                      >
                        Edit
                      </a>
                    )
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <div className="flex justify-end pt-2">
            <button
              onClick={() =>
                setMissingFieldsModal({ open: false, fields: [], message: "" })
              }
              className="px-4 py-2 bg-[#E89500] text-white rounded-lg text-sm font-medium hover:bg-[#d08600] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={viewModal.open}
        onClose={() => setViewModal({ open: false, data: null })}
        title="Student Details"
        size="lg"
      >
        {viewModal.data &&
          (() => {
            const s = viewModal.data;
            const p = s.user?.profile;
            const siblings = s.parent?.children?.filter((c) => c.id !== s.id);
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
                    <div className="w-20 h-24 rounded-xl bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-2xl font-bold">
                      {(p?.fullName || "S")[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {p?.fullName}
                    </h3>
                    <p className="text-sm text-gray-500">{s.user?.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-[#E89500]/10 text-[#E89500] text-xs font-medium rounded-full">
                        ID: {s.enrollmentNo}
                      </span>
                      <span className="px-2 py-0.5 bg-[#0E0648]/10 text-[#0E0648] text-xs font-medium rounded-full">
                        Student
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
                        {s.user?.email || "—"}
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

                {/* Academic Info */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Academic Information
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Enrollment No
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.enrollmentNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Class
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.class
                          ? `${s.class.name} ${s.class.section || ""}`.trim()
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Attendance Records
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.attendances?.length || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Grade Records
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.grades?.length || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Fee Records
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.fees?.length || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Enrolled On
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.createdAt
                          ? new Date(s.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Parent Section */}
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Parent / Guardian
                  </p>
                  {s.parent ? (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Name
                        </p>
                        <p className="text-sm font-medium text-gray-700">
                          {s.parent.profile?.fullName || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Email
                        </p>
                        <p className="text-sm font-medium text-gray-700">
                          {s.parent.email || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Phone
                        </p>
                        <p className="text-sm font-medium text-gray-700">
                          {s.parent.profile?.phone || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                          Address
                        </p>
                        <p className="text-sm font-medium text-gray-700">
                          {s.parent.profile?.address || "—"}
                        </p>
                      </div>
                      {siblings?.length > 0 && (
                        <div className="col-span-2">
                          <p className="text-xs text-gray-400 uppercase tracking-wide">
                            Siblings
                          </p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {siblings.map((sib) => (
                              <span
                                key={sib.id}
                                className="px-2 py-0.5 bg-[#E89500]/10 text-[#E89500] text-xs font-medium rounded-full"
                              >
                                {sib.user?.profile?.fullName} (
                                {sib.enrollmentNo})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">
                      No parent linked to this student
                    </p>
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
                        className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${s.user?.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {s.user?.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">
                        Account Created
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {s.user?.createdAt
                          ? new Date(s.user.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ID Card Actions */}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={async () => {
                      try {
                        setIdCardLoading(true);
                        const token = localStorage.getItem("token");
                        const res = await fetch(`/api/id-card/${s.id}/image`, {
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (!res.ok) {
                          const body = await res.json().catch(() => ({}));
                          throw new Error(body.error || "Failed to generate preview");
                        }
                        const blob = await res.blob();
                        const url = URL.createObjectURL(blob);
                        setIdCardPreview(url);
                      } catch (e) {
                        showError(e.message || "Failed to generate ID card preview");
                      } finally {
                        setIdCardLoading(false);
                      }
                    }}
                    className="px-3 py-2 bg-[#0E0648] text-white rounded-lg text-sm font-medium hover:bg-[#1a0f6e] transition-colors"
                    disabled={idCardLoading}
                  >
                    {idCardLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="loader mr-2"></span>Generating...
                      </span>
                    ) : (
                      "Preview ID Card"
                    )}
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const token = localStorage.getItem("token");
                        const res = await fetch(`/api/id-card/${s.id}/pdf`, {
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (!res.ok) {
                          const body = await res.json().catch(() => ({}));
                          throw new Error(body.error || "Failed to download PDF");
                        }
                        const blob = await res.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `ID-${s.fullName || s.id}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        window.URL.revokeObjectURL(url);
                      } catch (e) {
                        showError(e.message || "Failed to download PDF");
                      }
                    }}
                    className="px-3 py-2 bg-[#E89500] text-white rounded-lg text-sm font-medium hover:bg-[#d08600] transition-colors"
                  >
                    Download PDF
                  </button>
                </div>

                {/* ID Card Preview Modal */}
                <Modal
                  isOpen={!!idCardPreview}
                  onClose={() => {
                    if (idCardPreview) URL.revokeObjectURL(idCardPreview);
                    setIdCardPreview(null);
                  }}
                  title="ID Card Preview"
                  size="sm"
                >
                  {idCardLoading ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      <span className="loader mb-2"></span>
                      <span className="text-gray-500">
                        Generating ID card...
                      </span>
                    </div>
                  ) : idCardPreview ? (
                    <img
                      src={idCardPreview}
                      alt="ID Card Preview"
                      className="w-85 h-52.5 rounded-xl border shadow mx-auto"
                    />
                  ) : null}
                </Modal>
                {/*
                Add loader CSS if not present
                Place this in your global CSS if not already present
                .loader {
                  border: 3px solid #f3f3f3;
                  border-top: 3px solid #0E0648;
                  border-radius: 50%;
                  width: 18px;
                  height: 18px;
                  animation: spin 1s linear infinite;
                }
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              */}
              </div>
            );
          })()}
      </Modal>

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Student" : "Add Student"}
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
          {/* Parent / Guardian Section */}
          <div className="border-t border-gray-100 pt-3 mt-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Parent / Guardian
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Full Name{" "}
                  {!modal.data && <span className="text-red-400">*</span>}
                </label>
                <input
                  value={form.parentFullName}
                  onChange={(e) =>
                    setForm({ ...form, parentFullName: e.target.value })
                  }
                  required={!modal.data}
                  placeholder="Parent or guardian's full name"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
                />
                {!modal.data && (
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    A parent account will be created automatically
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Phone{" "}
                  {!modal.data && <span className="text-red-400">*</span>}
                </label>
                <input
                  value={form.parentPhone}
                  onChange={(e) =>
                    setForm({ ...form, parentPhone: e.target.value })
                  }
                  required={!modal.data}
                  placeholder="Parent's phone number"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Enrollment No
            </label>
            <input
              value={form.enrollmentNo}
              onChange={(e) =>
                setForm({ ...form, enrollmentNo: e.target.value })
              }
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class
            </label>
            <Select
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
              placeholder="— Select Class —"
              options={
                Array.isArray(classes)
                  ? classes.map((c) => ({
                      value: c.id,
                      label: `${c.name} ${c.section || ""}`.trim(),
                    }))
                  : []
              }
            />
          </div>
          {/* Examination Section */}
          <div className="border-t border-gray-100 pt-3 mt-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Examination (Grades 7, 9 &amp; 12)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Grade
                </label>
                <Select
                  value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value, examNumber: e.target.value && !["7","9","12"].includes(e.target.value) ? "" : form.examNumber })}
                  placeholder="— Grade —"
                  options={[
                    { value: "1", label: "Grade 1" },
                    { value: "2", label: "Grade 2" },
                    { value: "3", label: "Grade 3" },
                    { value: "4", label: "Grade 4" },
                    { value: "5", label: "Grade 5" },
                    { value: "6", label: "Grade 6" },
                    { value: "7", label: "Grade 7" },
                    { value: "8", label: "Grade 8" },
                    { value: "9", label: "Grade 9" },
                    { value: "10", label: "Grade 10" },
                    { value: "11", label: "Grade 11" },
                    { value: "12", label: "Grade 12" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Exam Number
                  {["7","9","12"].includes(form.grade) && (
                    <span className="text-[#E89500] ml-1 text-xs">(shown on ID)</span>
                  )}
                </label>
                <input
                  value={form.examNumber}
                  onChange={(e) => setForm({ ...form, examNumber: e.target.value })}
                  placeholder={["7","9","12"].includes(form.grade) ? `Grade ${form.grade} exam no.` : "Select grade 7, 9 or 12"}
                  disabled={!["7","9","12"].includes(form.grade)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 disabled:bg-gray-50 disabled:text-gray-400"
                />
              </div>
            </div>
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
export default Students;
