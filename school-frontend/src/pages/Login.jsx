// src/pages/Login.jsx
import { useState } from "react";
import bg from "../assets/bg.jpg";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [mode, setMode] = useState("staff"); // "staff", "student", or "parent"
  const [staffType, setStaffType] = useState("admin"); // "admin" or "teacher"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [fullName, setFullName] = useState("");
  const [enrollmentNo, setEnrollmentNo] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, studentLogin, parentLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "student") {
        await studentLogin(fullName, enrollmentNo);
      } else if (mode === "parent") {
        await parentLogin(fullName, enrollmentNo);
      } else if (staffType === "admin") {
        await login(email, password, { secretKey });
      } else {
        await login(email, password, { employeeId });
      }
      navigate("/dashboard");
    } catch (err) {
      // Always show a generic error message to avoid leaking backend info
      setError("Login failed. Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="w-full max-w-md">
        {/* Mobile Logo */}
        <div className="text-center mb-8 lg:hidden">
          <img
            src="/src/assets/hero.png"
            alt="Kara"
            className="w-20 h-20 object-contain mx-auto mb-4"
          />
          <img
            src="/src/assets/karalogoWhite.png"
            alt="Kara"
            className="h-8 mx-auto mb-1"
          />
          <p className="text-white/70 mt-1">School Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 animate-scale-in">
          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            Welcome back
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            Sign in to your account to continue
          </p>

          {/* Mode Tabs */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => switchMode("staff")}
              className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
                mode === "staff"
                  ? "bg-white text-[#0E0648] shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => switchMode("student")}
              className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
                mode === "student"
                  ? "bg-white text-[#0E0648] shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => switchMode("parent")}
              className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${
                mode === "parent"
                  ? "bg-white text-[#0E0648] shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Parent
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "staff" ? (
              <>
                {/* Staff sub-toggle */}
                <div className="flex bg-gray-50 rounded-lg p-0.5 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStaffType("admin");
                      setError("");
                    }}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                      staffType === "admin"
                        ? "bg-[#0E0648] text-white"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStaffType("teacher");
                      setError("");
                    }}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                      staffType === "teacher"
                        ? "bg-[#0E0648] text-white"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Teacher
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="admin@school.com"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500] pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {staffType === "admin" ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Secret Key
                    </label>
                    <input
                      type="password"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      required
                      placeholder="Enter admin secret key"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Employee ID
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      required
                      placeholder="Enter your employee ID"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {mode === "parent" ? "Child's Student ID" : "Student ID"}
                  </label>
                  <input
                    type="text"
                    value={enrollmentNo}
                    onChange={(e) => setEnrollmentNo(e.target.value)}
                    required
                    placeholder={
                      mode === "parent"
                        ? "Enter your child's student ID"
                        : "Enter your student ID"
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600] transition-all disabled:opacity-60 btn-press hover:shadow-lg hover:shadow-[#E89500]/25"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              {mode === "staff"
                ? staffType === "admin"
                  ? "Enter your email, password and secret key"
                  : "Enter your email, password and employee ID"
                : mode === "student"
                  ? "Use your full name and student ID to sign in"
                  : "Use your full name and your child's student ID"}
            </p>
            {mode === "staff" && staffType === "admin" && (
              <p className="text-sm text-gray-500 text-center mt-3">
                New school?{" "}
                <Link
                  to="/register"
                  className="text-[#E89500] font-medium hover:underline"
                >
                  Register here
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
