import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { searchAll } from "../api/search";
import api from "../api/axios";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  DollarSign,
  Megaphone,
  Mail,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ChevronsLeft,
  ChevronsRight,
  KeyRound,
} from "lucide-react";

function Layout() {
  const iconMap = {
    dashboard: LayoutDashboard,
    students: Users,
    teachers: GraduationCap,
    classes: BookOpen,
    subjects: BookOpen,
    "academic-years": Calendar,
    timetable: Calendar,
    attendance: ClipboardCheck,
    grades: FileText,
    fees: DollarSign,
    announcements: Megaphone,
    messages: Mail,
    reports: BarChart3,
    "lesson-plans": BookOpen,
    conduct: ClipboardCheck,
    activities: GraduationCap,
    "email-settings": Mail,
    profile: Settings,
    "school-settings": Settings,
  };

  const navItems = {
    ADMIN: [
      { path: "/dashboard", label: "Dashboard", key: "dashboard" },
      { path: "/students", label: "Students", key: "students" },
      { path: "/teachers", label: "Teachers", key: "teachers" },
      { path: "/classes", label: "Courses", key: "classes" },
      { path: "/subjects", label: "Subjects", key: "subjects" },
      {
        path: "/academic-years",
        label: "Academic Years",
        key: "academic-years",
      },
      { path: "/timetable", label: "Timetable", key: "timetable" },
      { path: "/attendance", label: "Attendance", key: "attendance" },
      { path: "/grades", label: "Grades", key: "grades" },
      { path: "/fees", label: "Payment", key: "fees" },
      { path: "/announcements", label: "Announcements", key: "announcements" },
      { path: "/messages", label: "Messages", key: "messages" },
      { path: "/lesson-plans", label: "Lesson Plans", key: "lesson-plans" },
      { path: "/conduct", label: "Conduct", key: "conduct" },
      { path: "/activities", label: "Activities", key: "activities" },
      { path: "/reports", label: "Reports", key: "reports" },
      {
        path: "/school-settings",
        label: "School Settings",
        key: "school-settings",
      },
      {
        path: "/notifications",
        label: "Notifications",
        key: "notifications",
      },
      {
        path: "/email-settings",
        label: "Notification Settings",
        key: "email-settings",
      },
      { path: "/profile", label: "Settings", key: "profile" },
    ],
    TEACHER: [
      { path: "/dashboard", label: "Dashboard", key: "dashboard" },
      { path: "/classes", label: "My Classes", key: "classes" },
      { path: "/timetable", label: "Timetable", key: "timetable" },
      { path: "/attendance", label: "Attendance", key: "attendance" },
      { path: "/grades", label: "Grades", key: "grades" },
      { path: "/lesson-plans", label: "Lesson Plans", key: "lesson-plans" },
      { path: "/conduct", label: "Conduct", key: "conduct" },
      { path: "/activities", label: "Activities", key: "activities" },
      { path: "/announcements", label: "Announcements", key: "announcements" },
      { path: "/messages", label: "Messages", key: "messages" },
      { path: "/profile", label: "Settings", key: "profile" },
    ],
    STUDENT: [
      { path: "/dashboard", label: "Dashboard", key: "dashboard" },
      { path: "/timetable", label: "Timetable", key: "timetable" },
      { path: "/grades", label: "My Grades", key: "grades" },
      { path: "/fees", label: "My Fees", key: "fees" },
      { path: "/conduct", label: "My Conduct", key: "conduct" },
      { path: "/activities", label: "My Activities", key: "activities" },
      { path: "/announcements", label: "Announcements", key: "announcements" },
      { path: "/profile", label: "Settings", key: "profile" },
    ],
    PARENT: [
      { path: "/dashboard", label: "Dashboard", key: "dashboard" },
      { path: "/grades", label: "Grades", key: "grades" },
      { path: "/fees", label: "Fees", key: "fees" },
      { path: "/attendance", label: "Attendance", key: "attendance" },
      { path: "/conduct", label: "Conduct", key: "conduct" },
      { path: "/activities", label: "Activities", key: "activities" },
      { path: "/announcements", label: "Announcements", key: "announcements" },
      { path: "/messages", label: "Messages", key: "messages" },
      { path: "/profile", label: "Settings", key: "profile" },
    ],
  };

  const { user, logout, changePassword } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("sidebarCollapsed") === "true",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef();
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef();
  const [notifications, setNotifications] = useState([]);
  const [notifDismissed, setNotifDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem("dismissed_notifs") || "[]"); } catch { return []; }
  });

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get("/notifications");
      const items = res.data.items || [];
      setNotifications(items.filter((n) => !notifDismissed.includes(n.id)));
    } catch {
      // silently fail — notifications are non-critical
    }
  }, [notifDismissed]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const dismissNotif = (id) => {
    const next = [...notifDismissed, id];
    setNotifDismissed(next);
    localStorage.setItem("dismissed_notifs", JSON.stringify(next));
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifs = () => {
    const ids = notifications.map((n) => n.id);
    const next = [...notifDismissed, ...ids];
    setNotifDismissed(next);
    localStorage.setItem("dismissed_notifs", JSON.stringify(next));
    setNotifications([]);
  };
  // Search logic
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }
    setSearchLoading(true);
    const timeout = setTimeout(() => {
      searchAll(searchQuery)
        .then((results) => {
          setSearchResults(results);
          setShowSearchDropdown(true);
        })
        .catch(() => setSearchResults([]))
        .finally(() => setSearchLoading(false));
    }, 350);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // Hide dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    }
    if (showSearchDropdown) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showSearchDropdown]);
  const isCollapsed = collapsed && !sidebarOpen;
  const toggleCollapsed = () => {
    const next = !collapsed;
    localStorage.setItem("sidebarCollapsed", next);
    setCollapsed(next);
  };
  const items = navItems[user?.role] || [];
  const isActive = (path) =>
    location.pathname === path ||
    (path !== "/dashboard" && location.pathname.startsWith(path));
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match");
      return;
    }
    setPwLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPwSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowChangePassword(false);
        setPwSuccess(false);
      }, 1500);
    } catch (err) {
      setPwError(err.response?.data?.error || "Failed to change password");
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#e8eef7] p-2 sm:p-3 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex w-full h-full">
        {/* Sidebar */}
        <div
          style={{ "--sidebar-tooltip-left": isCollapsed ? "84px" : "240px" }}
          className={`h-full ${isCollapsed ? "w-16" : "w-55"} flex flex-col transition-all duration-200 bg-transparent`}
        >
          <div
            className={`hidden lg:flex items-center shrink-0 pt-1 pb-3 ${isCollapsed ? "justify-center px-2" : "gap-2.5 px-4"}`}
          >
            {isCollapsed ? (
              <img src="karaicon.svg" alt="Kara" className="h-7 w-7" />
            ) : (
              <img src="/src/assets/karalogo.png" alt="Kara" className="h-7" />
            )}
          </div>
          <aside className="relative flex-1 min-h-0 bg-linear-to-b from-[#0E0648] to-[#0a0430] text-white flex flex-col rounded-2xl shadow-xl overflow-visible">
            <div className="lg:hidden flex items-center justify-end px-3 pt-3 pb-1 shrink-0">
              <button
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                <X size={18} className="text-white/70" />
              </button>
            </div>
            <button
              onClick={toggleCollapsed}
              className="absolute -right-3 top-8 w-6 h-6 bg-white rounded-full shadow-md hidden items-center justify-center hover:bg-gray-50 transition-colors z-10 lg:flex cursor-pointer"
            >
              {isCollapsed ? (
                <ChevronsRight size={14} className="text-gray-600" />
              ) : (
                <ChevronsLeft size={14} className="text-gray-600" />
              )}
            </button>
            <nav className="flex-1 px-3 pt-1 lg:pt-4 overflow-y-auto overflow-x-visible hide-scrollbar stagger-children">
              {items.map((item) => {
                const Icon = iconMap[item.key] || LayoutDashboard;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    data-tooltip={item.label}
                    className={`tooltip-wrapper flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-xl mb-0.5 text-[13px] font-medium transition-all duration-200 btn-press ${active ? "bg-white/20 text-white shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.2 : 1.8}
                      className="shrink-0"
                    />
                    {!isCollapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
            <div className="px-3 pb-5">
              {user?.role === "TEACHER" && (
                <button
                  onClick={() => setShowChangePassword(true)}
                  className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-xl text-[13px] font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all w-full mb-0.5`}
                >
                  <KeyRound size={18} strokeWidth={1.8} className="shrink-0" />
                  {!isCollapsed && <span>Change Password</span>}
                </button>
              )}
              <button
                onClick={logout}
                className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-2.5 rounded-xl text-[13px] font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all w-full`}
              >
                <LogOut size={18} strokeWidth={1.8} className="shrink-0" />
                {!isCollapsed && <span>Logout</span>}
              </button>
            </div>
          </aside>
        </div>
        {/* Main Area */}
        <div className="flex-1 flex flex-col overflow-hidden ml-3 md:ml-4 lg:ml-6">
          {/* Top Bar */}

          <header className="bg-white h-15 flex items-center px-4 md:px-6 shrink-0 shadow-sm rounded-2xl">
            {/* Left: menu, title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={20} className="text-gray-600" />
              </button>
              <h1 className="text-lg font-semibold text-gray-800 hidden sm:block truncate max-w-40">
                {items.find((i) => isActive(i.path))?.label || "Dashboard"}
              </h1>
            </div>
            {/* Center: Search Bar */}
            <div className="flex-1 flex justify-center">
              <div
                className="relative w-full max-w-md hidden md:block"
                ref={searchRef}
              >
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(true);
                  }}
                  placeholder="Search for students/teachers/document..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  onFocus={() =>
                    searchResults.length > 0 && setShowSearchDropdown(true)
                  }
                />
                {showSearchDropdown && (
                  <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-80 overflow-y-auto animate-fade-in-fast">
                    {searchLoading ? (
                      <div className="p-4 text-center text-gray-400 text-sm">
                        Searching...
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="p-4 text-center text-gray-400 text-sm">
                        No results found
                      </div>
                    ) : (
                      <ul>
                        {searchResults.map((result, idx) => (
                          <li
                            key={result.id || idx}
                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 border-gray-100"
                            onClick={() => {
                              setShowSearchDropdown(false);
                              setSearchQuery("");
                              if (result.link) navigate(result.link);
                            }}
                          >
                            <div className="font-medium text-gray-800">
                              {result.title || result.name || result.text}
                            </div>
                            {result.type && (
                              <div className="text-xs text-gray-400 mt-1">
                                {result.type}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
            {/* Right: Notification Bell and User Avatar */}
            <div className="flex items-center gap-2.5 relative">
              <button
                className="tooltip-top relative p-2 rounded-xl hover:bg-gray-100 transition-colors btn-press"
                data-tooltip="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                ref={notifRef}
              >
                <Bell size={19} className="text-gray-500" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse-dot">
                    {notifications.length > 9 ? "9+" : notifications.length}
                  </span>
                )}
              </button>
              {/* Notification Dropdown */}
              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 max-w-xs bg-white rounded-2xl shadow-xl border border-gray-100 z-50 animate-fade-in-fast">
                  <div className="p-4 border-b border-gray-100 font-semibold text-gray-800 flex items-center justify-between">
                    <span>Notifications</span>
                    {notifications.length > 0 && (
                      <button
                        className="text-xs text-red-500 hover:underline ml-2"
                        onClick={clearAllNotifs}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  <ul className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 && (
                      <li className="px-4 py-6 text-center text-gray-400 text-sm">
                        No notifications
                      </li>
                    )}
                    {notifications.map((notif) => (
                      <li
                        key={notif.id}
                        className="px-4 py-3 flex items-start gap-2 hover:bg-gray-50 group"
                      >
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-800">
                            {notif.title}
                          </div>
                          {notif.body && (
                            <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                              {notif.body}
                            </div>
                          )}
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </div>
                          {notif.link && (
                            <Link
                              to={notif.link}
                              className="mt-1 text-xs text-[#E89500] hover:underline"
                              onClick={() => setNotifOpen(false)}
                            >
                              View →
                            </Link>
                          )}
                        </div>
                        <button
                          className="ml-2 p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                          title="Dismiss"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissNotif(notif.id);
                          }}
                        >
                          <X size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="p-2 text-center text-xs">
                    {notifications.length === 0 ? (
                      <span className="text-gray-400">You're all caught up!</span>
                    ) : (
                      <Link
                        to="/notifications"
                        className="text-[#E89500] hover:underline"
                        onClick={() => setNotifOpen(false)}
                      >
                        View all notifications
                      </Link>
                    )}
                  </div>
                </div>
              )}
              <div
                className="tooltip-top flex items-center gap-2.5"
                data-tooltip={user?.profile?.fullName || user?.email}
              >
                <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-white font-semibold text-sm shadow-md transition-transform hover:scale-110 bg-linear-to-br from-[#E89500] to-[#0E0648]">
                  {user?.profile?.avatarUrl ? (
                    <img
                      src={user.profile.avatarUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user?.profile?.fullName?.[0] ||
                    user?.email?.[0]?.toUpperCase()
                  )}
                </div>
              </div>
            </div>
          </header>
          {/* Page Content */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 mt-3 bg-white rounded-2xl shadow-sm">
            <div key={location.pathname} className="animate-fade-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 bg-black/50 z-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-scale-in">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              Change Password
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              Enter your current password and a new password
            </p>
            {pwSuccess ? (
              <div className="bg-green-50 text-green-600 text-sm rounded-xl px-4 py-3 text-center">
                Password changed successfully!
              </div>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-4">
                {pwError && (
                  <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3">
                    {pwError}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    placeholder="Enter current password"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setPwError("");
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmPassword("");
                    }}
                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwLoading}
                    className="flex-1 py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600] transition-all disabled:opacity-60"
                  >
                    {pwLoading ? "Saving..." : "Update"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Layout;
