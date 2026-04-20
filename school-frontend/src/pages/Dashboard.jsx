// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../api/axios";
import Loading, { DashboardSkeleton } from "../components/Loading";
import Select from "../components/Select";
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#0E0648", "#E89500", "#10b981", "#ef4444"];

function StatCard({ icon: Icon, label, value, change, changeType, color }) {
  return (
    <div
      className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm card-hover cursor-default"
      title={`${label}: ${value}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-xl sm:text-2xl font-bold text-gray-800 mt-1">
            {value}
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform hover:scale-110"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
      </div>
      {change && (
        <div className="flex items-center gap-1 mt-3">
          <span
            className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${
              changeType === "up"
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {changeType === "up" ? (
              <TrendingUp size={12} className="mr-0.5" />
            ) : (
              <TrendingDown size={12} className="mr-0.5" />
            )}
            {change}
          </span>
        </div>
      )}
    </div>
  );
}

function PaymentDonut({ collected, pending, total }) {
  const paidPct = total > 0 ? Math.round((collected / total) * 100) : 0;
  const data = [
    { name: "Collected", value: collected },
    { name: "Pending", value: pending },
  ];
  return (
    <div className="flex items-center gap-6">
      <div className="relative w-32 h-32">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={35}
              outerRadius={55}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-gray-800">{paidPct}%</span>
          <span className="text-[10px] text-gray-400">Paid</span>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint =
      user?.role === "ADMIN"
        ? "/dashboard/admin"
        : user?.role === "TEACHER"
          ? "/dashboard/teacher"
          : user?.role === "STUDENT"
            ? "/dashboard/student"
            : "/dashboard/parent";

    api
      .get(endpoint)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!data) return <p className="text-gray-500">Failed to load dashboard.</p>;

  // Admin dashboard
  if (user?.role === "ADMIN") {
    const stats = data.stats || data;
    const topStudents = data.topStudents || [];
    const recentFees = data.recentFees || [];
    const attendanceData = data.attendanceData || [];

    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Top row: Top Performers + Stats Cards */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 stagger-children">
          {/* Top Performer Table */}
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm p-4 sm:p-5 card-hover">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800">
                Top Performer
              </h2>
              <button className="text-xs text-gray-400 hover:text-[#E89500]">
                Full Chart
              </button>
            </div>
            <div className="flex gap-3 mb-4">
              {["Today", "Week", "Month", "Year"].map((tab, i) => (
                <button
                  key={tab}
                  className={`text-xs px-3 py-1.5 rounded-lg ${
                    i === 0
                      ? "bg-gray-100 text-gray-800 font-medium"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-gray-400 border-b border-gray-100">
                    <th className="pb-2 text-left font-medium">Photo</th>
                    <th className="pb-2 text-left font-medium">Name</th>
                    <th className="pb-2 text-left font-medium hidden sm:table-cell">
                      ID Number
                    </th>
                    <th className="pb-2 text-left font-medium hidden sm:table-cell">
                      Year
                    </th>
                    <th className="pb-2 text-left font-medium">Marks</th>
                    <th className="pb-2 text-left font-medium">Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {topStudents.length > 0 ? (
                    topStudents.map((s, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-50 hover:bg-gray-50/50"
                      >
                        <td className="py-3">
                          {s.avatarUrl ? (
                            <img
                              src={s.avatarUrl}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#E89500] to-[#0E0648] flex items-center justify-center text-white text-xs font-semibold">
                              {(s.name || "S")[0]}
                            </div>
                          )}
                        </td>
                        <td className="py-3 font-medium text-gray-700">
                          {s.name || "Student"}
                        </td>
                        <td className="py-3 text-gray-500 hidden sm:table-cell">
                          {s.enrollmentNo || "—"}
                        </td>
                        <td className="py-3 text-gray-500 hidden sm:table-cell">
                          {new Date().getFullYear()}
                        </td>
                        <td className="py-3 text-gray-700 font-medium">
                          {s.totalMarks || 0}
                        </td>
                        <td className="py-3">
                          <span className="text-xs font-semibold text-[#E89500] bg-[#E89500]/10 px-2.5 py-1 rounded-full">
                            #{i + 1}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-gray-400 text-sm"
                      >
                        No grade data yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stats cards column */}
          <div className="space-y-4">
            <StatCard
              icon={Users}
              label="Total Students"
              value={
                stats.totalStudents >= 1000
                  ? `${(stats.totalStudents / 1000).toFixed(1)}K`
                  : stats.totalStudents
              }
              change="+34%"
              changeType="up"
              color="#0E0648"
            />
            <StatCard
              icon={BookOpen}
              label="Total Courses"
              value={stats.totalClasses || 0}
              change="+34%"
              changeType="up"
              color="#f59e0b"
            />
            <StatCard
              icon={DollarSign}
              label="Total Earnings"
              value={`$${
                stats.collectedFees >= 1000
                  ? `${(stats.collectedFees / 1000).toFixed(0)}K`
                  : stats.collectedFees || 0
              }`}
              change="-12%"
              changeType="down"
              color="#ef4444"
            />
          </div>
        </div>

        {/* Second row: Payment + Schedule */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 stagger-children">
          {/* Payment card */}
          <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-5 card-hover">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800">Payment</h2>
              <button className="text-xs text-gray-400 hover:text-[#E89500]">
                Full Chart
              </button>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <PaymentDonut
                collected={stats.collectedFees || 0}
                pending={stats.pendingFees || 0}
                total={stats.totalFees || 0}
              />
              <div className="flex-1 space-y-3">
                {recentFees.length > 0 ? (
                  recentFees.slice(0, 5).map((item, i) => {
                    const statusColors = {
                      PAID: "bg-green-50 text-green-600",
                      PARTIAL: "bg-yellow-50 text-yellow-600",
                      UNPAID: "bg-red-50 text-red-600",
                      OVERDUE: "bg-red-50 text-red-600",
                    };
                    const label = `$${item.amount} - ${item.student?.user?.profile?.fullName || "Student"}`;
                    const status = item.status || "UNPAID";

                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-gray-600 truncate max-w-50">
                          {label}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full font-medium ${statusColors[status] || "bg-gray-50 text-gray-600"}`}
                        >
                          {status}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-400">No fee records yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Calendar / Schedule */}
          <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-5 card-hover">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800">
                Schedule
              </h2>
              <div className="flex gap-2">
                <div className="w-24">
                  <Select
                    value="2026"
                    onChange={() => {}}
                    options={[{ value: "2026", label: "2026" }]}
                    className="text-xs py-1 px-2"
                  />
                </div>
                <div className="w-24">
                  <Select
                    value="April"
                    onChange={() => {}}
                    options={[{ value: "April", label: "April" }]}
                    className="text-xs py-1 px-2"
                  />
                </div>
              </div>
            </div>
            <MiniCalendar />
          </div>
        </div>

        {/* Third row: Attendance Charts */}
        <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-5 card-hover">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">
              Attendance
            </h2>
            <button className="text-xs text-gray-400 hover:text-[#E89500]">
              Full Chart
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {attendanceData.length > 0 ? (
              <>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-3">
                    Students
                  </p>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <LineChart data={attendanceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "#9ca3af" }}
                        />
                        <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="students"
                          stroke="#0E0648"
                          strokeWidth={2}
                          dot={{ r: 3, fill: "#0E0648" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-3">
                    Teachers
                  </p>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <LineChart data={attendanceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "#9ca3af" }}
                        />
                        <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="teachers"
                          stroke="#a855f7"
                          strokeWidth={2}
                          dot={{ r: 3, fill: "#a855f7" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            ) : (
              <div className="col-span-2 py-12 text-center text-gray-400 text-sm">
                Attendance data will appear here as records are added
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Teacher dashboard
  if (user?.role === "TEACHER") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={BookOpen}
            label="My Classes"
            value={data.classes?.length || 0}
            color="#0E0648"
          />
          <StatCard
            icon={Users}
            label="Total Students"
            value={data.totalStudents || 0}
            color="#10b981"
          />
          <StatCard
            icon={DollarSign}
            label="Timetable Entries"
            value={data.timetable?.length || 0}
            color="#f59e0b"
          />
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Today's Schedule
          </h2>
          {data.timetable?.length > 0 ? (
            <div className="space-y-2">
              {data.timetable.map((t, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {t.subject?.name || "Subject"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {t.class?.name} {t.class?.section}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {t.startTime} - {t.endTime}
                    </p>
                    {t.room && <p className="text-xs text-gray-400">Room {t.room}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No schedule for today.</p>
          )}
        </div>
      </div>
    );
  }

  // Student dashboard
  if (user?.role === "STUDENT") {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={Users}
            label="Attendance Rate"
            value={`${data.attendanceRate || 0}%`}
            color="#0E0648"
          />
          <StatCard
            icon={BookOpen}
            label="Recent Grades"
            value={data.recentGrades?.length || 0}
            color="#10b981"
          />
          <StatCard
            icon={DollarSign}
            label="Pending Fees"
            value={data.pendingFees?.length || 0}
            color="#ef4444"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Recent Grades
            </h2>
            {data.recentGrades?.slice(0, 5).map((g, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-2"
              >
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {g.subject}
                  </p>
                  <p className="text-xs text-gray-400">{g.exam}</p>
                </div>
                <span className="text-sm font-semibold text-[#E89500]">
                  {g.marks}/{g.maxMarks}
                </span>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Today's Timetable
            </h2>
            {data.timetable?.map((t, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl mb-2"
              >
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {t.subject?.name}
                  </p>
                  <p className="text-xs text-gray-400">Room {t.room}</p>
                </div>
                <p className="text-sm text-gray-500">
                  {t.startTime} - {t.endTime}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Parent dashboard
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          icon={Users}
          label="Children"
          value={data.children?.length || 0}
          color="#0E0648"
        />
        <StatCard
          icon={DollarSign}
          label="Pending Fees"
          value={data.pendingFees?.length || 0}
          color="#ef4444"
        />
      </div>
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-4">
          Children Overview
        </h2>
        {data.children?.map((child, i) => (
          <div key={i} className="p-4 bg-gray-50 rounded-xl mb-3">
            <p className="text-sm font-medium text-gray-700">
              {child.user?.profile?.fullName}
            </p>
            <p className="text-xs text-gray-400">
              {child.class?.name} {child.class?.section} • {child.enrollmentNo}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniCalendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const adjustedFirst = firstDay === 0 ? 6 : firstDay - 1; // Monday start

  const days = [];
  for (let i = 0; i < adjustedFirst; i++) {
    const prevDate = new Date(year, month, -adjustedFirst + i + 1).getDate();
    days.push({ day: prevDate, current: false });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, current: true, isToday: i === today.getDate() });
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div
            key={d}
            className="text-center text-[11px] font-medium text-gray-400 py-1"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.slice(0, 35).map((d, i) => (
          <div
            key={i}
            className={`text-center py-1.5 text-xs rounded-lg cursor-default ${
              d.isToday
                ? "bg-[#E89500] text-white font-bold"
                : d.current
                  ? "text-gray-700 hover:bg-gray-50"
                  : "text-gray-300"
            }`}
          >
            {d.day}
          </div>
        ))}
      </div>
    </div>
  );
}
