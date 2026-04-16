// src/pages/Reports.jsx
import { useState, useEffect } from "react";
import api from "../api/axios";
import Loading, { ChartSkeleton } from "../components/Loading";
import Select from "../components/Select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#0E0648", "#E89500", "#10b981", "#ef4444", "#8b5cf6"];

export default function Reports() {
  const [tab, setTab] = useState("attendance");
  const [attendanceData, setAttendanceData] = useState(null);
  const [gradeData, setGradeData] = useState(null);
  const [feeData, setFeeData] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  useEffect(() => {
    api
      .get("/classes")
      .then((r) => {
        const raw = r.data.data ?? r.data;
        const list = Array.isArray(raw) ? raw : [];
        setClasses(list);
        if (list.length > 0) setSelectedClass(list[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === "attendance" && selectedClass) {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1)
        .toISOString()
        .split("T")[0];
      const end = now.toISOString().split("T")[0];
      api
        .get(
          `/reports/attendance?classId=${selectedClass}&startDate=${start}&endDate=${end}`,
        )
        .then((r) => setAttendanceData(r.data))
        .catch(() => setAttendanceData({ classAverage: 0, students: [] }));
    } else if (tab === "grades") {
      api
        .get("/reports/grades")
        .then((r) => setGradeData(r.data))
        .catch(() => setGradeData({}));
    } else if (tab === "fees") {
      api
        .get("/reports/fees")
        .then((r) => setFeeData(r.data))
        .catch(() => setFeeData({}));
    }
  }, [tab, selectedClass]);

  return (
    <div>
      <div className="flex gap-2 bg-gray-100 rounded-xl p-0.5 mb-6 w-fit">
        {["attendance", "grades", "fees"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm rounded-lg capitalize transition-colors ${tab === t ? "bg-white text-gray-800 shadow-sm font-medium" : "text-gray-500 hover:text-gray-700"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "attendance" && (
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">
              Attendance Report
            </h2>
            <div className="w-44">
              <Select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                placeholder="Select Class"
                options={classes.map((c) => ({
                  value: c.id,
                  label: c.name,
                }))}
              />
            </div>
          </div>
          {attendanceData ? (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <Stat
                  label="Students"
                  value={attendanceData.students?.length || 0}
                />
                <Stat
                  label="Class Average"
                  value={`${attendanceData.classAverage || 0}%`}
                  color="text-[#E89500]"
                />
                <Stat
                  label="Total Days"
                  value={attendanceData.students?.[0]?.totalDays || 0}
                />
              </div>
              {attendanceData.students?.length > 0 && (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={attendanceData.students}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="attendanceRate"
                        fill="#0E0648"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            <ChartSkeleton />
          )}
        </div>
      )}

      {tab === "grades" && (
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Grade Report
          </h2>
          {gradeData ? (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <Stat
                  label="Average GPA"
                  value={gradeData.averageGPA || "—"}
                  color="text-[#E89500]"
                />
                <Stat
                  label="Highest Score"
                  value={gradeData.highestScore || "—"}
                  color="text-green-600"
                />
                <Stat label="Total Graded" value={gradeData.totalGraded || 0} />
              </div>
              {gradeData.bySubject?.length > 0 && (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={gradeData.bySubject}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="average"
                        fill="#10b981"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            <ChartSkeleton />
          )}
        </div>
      )}

      {tab === "fees" && (
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Fee Collection Report
          </h2>
          {feeData ? (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Stat
                  label="Total Billed"
                  value={`$${feeData.totalBilled || 0}`}
                />
                <Stat
                  label="Collected"
                  value={`$${feeData.totalCollected || 0}`}
                  color="text-green-600"
                />
                <Stat
                  label="Outstanding"
                  value={`$${feeData.outstanding || 0}`}
                  color="text-red-600"
                />
                <Stat
                  label="Collection Rate"
                  value={`${feeData.collectionRate || 0}%`}
                  color="text-[#E89500]"
                />
              </div>
              {feeData.byStatus?.length > 0 && (
                <div className="h-64 flex justify-center">
                  <ResponsiveContainer width="60%" height="100%" minWidth={0}>
                    <PieChart>
                      <Pie
                        data={feeData.byStatus}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="count"
                        nameKey="status"
                        label
                      >
                        {feeData.byStatus.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            <ChartSkeleton />
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color = "text-gray-800" }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}
