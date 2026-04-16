// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { AlertProvider } from "./contexts/AlertContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import SchoolSettings from "./pages/SchoolSettings";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";
import Timetable from "./pages/Timetable";
import Attendance from "./pages/Attendance";
import Grades from "./pages/Grades";
import Fees from "./pages/Fees";
import Announcements from "./pages/Announcements";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";
import Subjects from "./pages/Subjects";
import AcademicYears from "./pages/AcademicYears";
import LessonPlans from "./pages/LessonPlans";
import Conduct from "./pages/Conduct";
import Activities from "./pages/Activities";
import EmailSettings from "./pages/EmailSettings";
import Notifications from "./pages/Notifications";

export default function App() {
  return (
    <BrowserRouter>
      <AlertProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/students"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <Students />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teachers"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <Teachers />
                  </ProtectedRoute>
                }
              />
              <Route path="/classes" element={<Classes />} />
              <Route path="/timetable" element={<Timetable />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/grades" element={<Grades />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/academic-years" element={<AcademicYears />} />
              <Route path="/lesson-plans" element={<LessonPlans />} />
              <Route path="/conduct" element={<Conduct />} />
              <Route path="/activities" element={<Activities />} />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/email-settings"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <EmailSettings />
                  </ProtectedRoute>
                }
              />
              <Route path="/profile" element={<Profile />} />
              <Route
                path="/school-settings"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <SchoolSettings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <Reports />
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </AlertProvider>
    </BrowserRouter>
  );
}
