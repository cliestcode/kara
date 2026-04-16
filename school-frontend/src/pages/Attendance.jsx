// src/pages/Attendance.jsx
import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import { Check, X, Save } from "lucide-react";
import { useAlert } from "../contexts/AlertContext";
import Select from "../components/Select";

export default function Attendance() {
  const { showAlert } = useAlert();
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [records, setRecords] = useState({});
  const [existing, setExisting] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/classes")
      .then((r) => {
        setClasses(
          Array.isArray(r.data.data)
            ? r.data.data
            : Array.isArray(r.data)
              ? r.data
              : [],
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    api
      .get(`/students?classId=${selectedClass}`)
      .then((r) => {
        const list = Array.isArray(r.data.data)
          ? r.data.data
          : Array.isArray(r.data)
            ? r.data
            : [];
        setStudents(list);
        const initial = {};
        list.forEach((s) => {
          initial[s.id] = true;
        });
        setRecords(initial);
      })
      .catch(() => {});

    api
      .get(`/attendance?classId=${selectedClass}&date=${date}`)
      .then((r) => {
        const data = Array.isArray(r.data.data)
          ? r.data.data
          : Array.isArray(r.data)
            ? r.data
            : [];
        setExisting(data);
        if (data.length > 0) {
          const map = {};
          data.forEach((a) => {
            map[a.studentId] = a.status;
          });
          setRecords((prev) => ({ ...prev, ...map }));
        }
      })
      .catch(() => {});
  }, [selectedClass, date]);

  const toggleStatus = (studentId) => {
    setRecords((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const entries = Object.entries(records).map(([studentId, status]) => ({
        studentId,
        status: Boolean(status),
      }));
      await api.post("/attendance/bulk", {
        classId: selectedClass,
        date,
        records: entries,
      });
      showAlert("Attendance saved!", "success");
    } catch (err) {
      console.error(err);
      showAlert("Error saving attendance", "error");
    }
    setSaving(false);
  };

  const canEdit = user?.role === "ADMIN" || user?.role === "TEACHER";

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <h2 className="text-base font-semibold text-gray-800">Attendance</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="w-40 sm:w-48">
            <Select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              placeholder="Select Class"
              options={classes.map((c) => ({
                value: c.id,
                label: `${c.name} ${c.section || ""}`.trim(),
              }))}
            />
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
          />
        </div>
      </div>

      {!selectedClass ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-400">
          Select a class to take attendance
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-400">
          No students in this class
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    #
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">
                    Enrollment
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map((s, i) => (
                  <tr key={s.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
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
                        <span className="font-medium text-gray-700">
                          {s.user?.profile?.fullName || s.user?.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                      {s.enrollmentNo}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {canEdit ? (
                        <button
                          onClick={() => toggleStatus(s.id)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto transition-colors ${
                            records[s.id]
                              ? "bg-green-100 text-green-600 hover:bg-green-200"
                              : "bg-red-100 text-red-600 hover:bg-red-200"
                          }`}
                        >
                          {records[s.id] ? (
                            <Check size={16} />
                          ) : (
                            <X size={16} />
                          )}
                        </button>
                      ) : (
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${records[s.id] ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
                        >
                          {records[s.id] ? "Present" : "Absent"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {canEdit && (
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] disabled:opacity-60"
              >
                <Save size={16} /> {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
