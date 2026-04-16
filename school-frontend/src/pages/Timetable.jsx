// src/pages/Timetable.jsx
import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import Modal from "../components/Modal";
import { Plus, Trash2, Edit } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
const DAY_SHORT = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
};

export default function Timetable() {
  const { showAlert, showConfirm } = useAlert();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [entries, setEntries] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [modal, setModal] = useState({ open: false, data: null });
  const [form, setForm] = useState({
    classId: "",
    subjectId: "",
    teacherId: "",
    day: "MONDAY",
    startTime: "",
    endTime: "",
    room: "",
  });

  const load = async () => {
    try {
      let res;
      if (isAdmin) {
        const params = selectedClass ? `?classId=${selectedClass}` : "";
        res = await api.get(`/timetable${params}`);
      } else {
        res = await api.get("/timetable/my");
      }
      const raw = res.data.data ?? res.data;
      setEntries(Array.isArray(raw) ? raw : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, [selectedClass]);
  useEffect(() => {
    if (isAdmin) {
      const toArr = (r) =>
        Array.isArray(r.data.data)
          ? r.data.data
          : Array.isArray(r.data)
            ? r.data
            : [];
      api.get("/classes").then((r) => setClasses(toArr(r))).catch(() => {});
      api.get("/subjects").then((r) => setSubjects(toArr(r))).catch(() => {});
      api.get("/teachers").then((r) => setTeachers(toArr(r))).catch(() => {});
    }
  }, [isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal.data) {
        await api.put(`/timetable/${modal.data.id}`, form);
      } else {
        await api.post("/timetable", form);
      }
      setModal({ open: false, data: null });
      load();
    } catch (err) {
      showAlert(err.response?.data?.error || "Error", "error");
    }
  };

  const handleDelete = async (id) => {
    const ok = await showConfirm(
      "Delete this entry?",
      "Delete Timetable Entry",
    );
    if (!ok) return;
    try {
      await api.delete(`/timetable/${id}`);
      load();
    } catch (e) {
      showAlert("Error deleting entry", "error");
    }
  };

  // Group by day
  const grouped = {};
  DAYS.forEach((d) => {
    grouped[d] = [];
  });
  entries.forEach((e) => {
    if (grouped[e.day]) grouped[e.day].push(e);
  });
  Object.values(grouped).forEach((arr) =>
    arr.sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-gray-800">Timetable</h2>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <Select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                placeholder="All Classes"
                options={classes.map((c) => ({
                  value: c.id,
                  label: `${c.name} ${c.section || ""}`.trim(),
                }))}
              />
              <button
                onClick={() => {
                  setForm({
                    classId: "",
                    subjectId: "",
                    teacherId: "",
                    day: "MONDAY",
                    startTime: "",
                    endTime: "",
                    room: "",
                  });
                  setModal({ open: true, data: null });
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600]"
              >
                <Plus size={16} /> Add Entry
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {DAYS.map((day) => (
          <div
            key={day}
            className="bg-white rounded-2xl shadow-sm overflow-hidden"
          >
            <div className="bg-[#0E0648] text-white text-center py-2.5 text-sm font-medium">
              {DAY_SHORT[day]}
            </div>
            <div className="p-3 space-y-2">
              {grouped[day].length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">
                  No classes
                </p>
              ) : (
                grouped[day].map((e) => (
                  <div
                    key={e.id}
                    className="bg-gray-50 rounded-xl p-3 group relative"
                  >
                    <p className="text-sm font-medium text-gray-700">
                      {e.subject?.name || "Subject"}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {e.startTime} – {e.endTime}
                    </p>
                    <p className="text-xs text-gray-400">
                      Room {e.room || "—"}
                    </p>
                    {e.teacher && (
                      <p className="text-xs text-[#E89500] mt-1">
                        {e.teacher?.user?.profile?.fullName}
                      </p>
                    )}
                    {user?.role === "ADMIN" && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                        <button
                          onClick={() => {
                            setForm({
                              classId: e.classId || "",
                              subjectId: e.subjectId || "",
                              teacherId: e.teacherId || "",
                              day: e.day,
                              startTime: e.startTime,
                              endTime: e.endTime,
                              room: e.room || "",
                            });
                            setModal({ open: true, data: e });
                          }}
                          className="p-1 rounded hover:bg-[#E89500]/10 text-[#E89500]"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="p-1 rounded hover:bg-red-50 text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, data: null })}
        title={modal.data ? "Edit Timetable Entry" : "Add Timetable Entry"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class
            </label>
            <Select
              value={form.classId}
              onChange={(e) => setForm({ ...form, classId: e.target.value })}
              required
              placeholder="Select"
              options={classes.map((c) => ({
                value: c.id,
                label: `${c.name} ${c.section || ""}`.trim(),
              }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <Select
              value={form.subjectId}
              onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              required
              placeholder="Select"
              options={subjects.map((s) => ({
                value: s.id,
                label: s.name,
              }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Teacher
            </label>
            <Select
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              required
              placeholder="Select"
              options={teachers.map((t) => ({
                value: t.id,
                label: t.user?.profile?.fullName || t.employeeId,
              }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Day
              </label>
              <Select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                options={DAYS.map((d) => ({
                  value: d,
                  label: DAY_SHORT[d],
                }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room
              </label>
              <input
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time
              </label>
              <input
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                placeholder="08:00"
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time
              </label>
              <input
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                placeholder="09:00"
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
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
