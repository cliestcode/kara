// src/pages/AcademicYears.jsx
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import Modal from "../components/Modal";
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useAlert } from "../contexts/AlertContext";

export default function AcademicYears() {
  const { showAlert, showConfirm } = useAlert();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [years, setYears] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [modal, setModal] = useState({ open: false, type: null, data: null });
  const [yearForm, setYearForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
  });
  const [termForm, setTermForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    academicYearId: "",
  });

  const load = useCallback(async () => {
    try {
      const res = await api.get("/academic-years");
      const raw = res.data.data ?? res.data;
      setYears(Array.isArray(raw) ? raw : []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleYearSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/academic-years/${modal.data.id}`, yearForm);
      } else {
        await api.post("/academic-years", yearForm);
      }
      setModal({ open: false, type: null, data: null });
      load();
    } catch (err) {
      console.error(err);
      showAlert("Error saving academic year", "error");
    }
  };

  const handleTermSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data?.termEdit) {
        await api.put(`/academic-years/terms/${modal.data.id}`, termForm);
      } else {
        await api.post("/academic-years/terms", termForm);
      }
      setModal({ open: false, type: null, data: null });
      load();
    } catch (err) {
      console.error(err);
      showAlert("Error saving term", "error");
    }
  };

  const handleDeleteYear = async (id) => {
    const ok = await showConfirm(
      "Delete this academic year?",
      "Delete Academic Year",
    );
    if (!ok) return;
    try {
      await api.delete(`/academic-years/${id}`);
      load();
    } catch (e) {
      console.error(e);
      showAlert("Error deleting academic year", "error");
    }
  };

  const handleDeleteTerm = async (id) => {
    const ok = await showConfirm("Delete this term?", "Delete Term");
    if (!ok) return;
    try {
      await api.delete(`/academic-years/terms/${id}`);
      load();
    } catch (e) {
      console.error(e);
      showAlert("Error deleting term", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-gray-800">
          Academic Years
        </h2>
        {isAdmin && (
          <button
            onClick={() => {
              setYearForm({
                name: "",
                startDate: "",
                endDate: "",
                isCurrent: false,
              });
              setModal({ open: true, type: "year", data: null });
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] transition-colors"
          >
            <Plus size={16} /> Add Year
          </button>
        )}
      </div>

      <div className="space-y-3">
        {years.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-400">
            No academic years yet
          </div>
        ) : (
          years.map((year) => (
            <div
              key={year.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50/50"
                onClick={() => toggleExpand(year.id)}
              >
                <div className="flex items-center gap-3">
                  {expanded[year.id] ? (
                    <ChevronDown size={18} className="text-gray-400" />
                  ) : (
                    <ChevronRight size={18} className="text-gray-400" />
                  )}
                  <Calendar size={18} className="text-[#E89500]" />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                      {year.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {new Date(year.startDate).toLocaleDateString()} –{" "}
                      {new Date(year.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  {year.isCurrent && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-600">
                      Current
                    </span>
                  )}
                </div>
                {isAdmin && (
                  <div
                    className="flex gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        setYearForm({
                          name: year.name,
                          startDate: year.startDate?.split("T")[0] || "",
                          endDate: year.endDate?.split("T")[0] || "",
                          isCurrent: year.isCurrent || false,
                        });
                        setModal({ open: true, type: "year", data: year });
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#E89500]/10 text-[#E89500]"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      onClick={() => handleDeleteYear(year.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>

              {expanded[year.id] && (
                <div className="border-t border-gray-100 p-4 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-medium text-gray-500 uppercase">
                      Terms
                    </p>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setTermForm({
                            name: "",
                            startDate: "",
                            endDate: "",
                            academicYearId: year.id,
                          });
                          setModal({ open: true, type: "term", data: null });
                        }}
                        className="text-xs text-[#E89500] hover:underline font-medium"
                      >
                        + Add Term
                      </button>
                    )}
                  </div>
                  {year.terms?.length > 0 ? (
                    <div className="space-y-2">
                      {year.terms.map((term) => (
                        <div
                          key={term.id}
                          className="flex items-center justify-between bg-white rounded-xl p-3"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {term.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(term.startDate).toLocaleDateString()} –{" "}
                              {new Date(term.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          {isAdmin && (
                            <div className="flex gap-1">
                              <button
                                onClick={() => {
                                  setTermForm({
                                    name: term.name,
                                    startDate:
                                      term.startDate?.split("T")[0] || "",
                                    endDate: term.endDate?.split("T")[0] || "",
                                    academicYearId: year.id,
                                  });
                                  setModal({
                                    open: true,
                                    type: "term",
                                    data: { ...term, termEdit: true },
                                  });
                                }}
                                className="p-1 rounded hover:bg-[#E89500]/10 text-[#E89500]"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteTerm(term.id)}
                                className="p-1 rounded hover:bg-red-50 text-red-500"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 text-center py-4">
                      No terms added yet
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Academic Year Modal */}
      <Modal
        isOpen={modal.open && modal.type === "year"}
        onClose={() => setModal({ open: false, type: null, data: null })}
        title={modal.data ? "Edit Academic Year" : "New Academic Year"}
      >
        <form onSubmit={handleYearSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              value={yearForm.name}
              onChange={(e) =>
                setYearForm({ ...yearForm, name: e.target.value })
              }
              required
              placeholder="e.g. 2025-2026"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={yearForm.startDate}
                onChange={(e) =>
                  setYearForm({ ...yearForm, startDate: e.target.value })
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
                value={yearForm.endDate}
                onChange={(e) =>
                  setYearForm({ ...yearForm, endDate: e.target.value })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={yearForm.isCurrent}
              onChange={(e) =>
                setYearForm({ ...yearForm, isCurrent: e.target.checked })
              }
              className="rounded"
            />
            <span className="text-sm text-gray-700">Mark as current year</span>
          </label>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            {modal.data ? "Update" : "Create"}
          </button>
        </form>
      </Modal>

      {/* Term Modal */}
      <Modal
        isOpen={modal.open && modal.type === "term"}
        onClose={() => setModal({ open: false, type: null, data: null })}
        title={modal.data?.termEdit ? "Edit Term" : "New Term"}
      >
        <form onSubmit={handleTermSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              value={termForm.name}
              onChange={(e) =>
                setTermForm({ ...termForm, name: e.target.value })
              }
              required
              placeholder="e.g. Term 1"
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={termForm.startDate}
                onChange={(e) =>
                  setTermForm({ ...termForm, startDate: e.target.value })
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
                value={termForm.endDate}
                onChange={(e) =>
                  setTermForm({ ...termForm, endDate: e.target.value })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600]"
          >
            {modal.data?.termEdit ? "Update" : "Create"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
