// src/pages/Register.jsx
import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Eye, EyeOff, Upload, X } from "lucide-react";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    secretKey: "",
    schoolName: "",
    schoolAddress: "",
    schoolPhone: "",
    schoolEmail: "",
    schoolWebsite: "",
    schoolMotto: "",
  });
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const logoRef = useRef(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogo(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const removeLogo = () => {
    setLogo(null);
    setLogoPreview(null);
    if (logoRef.current) logoRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("fullName", form.fullName);
      formData.append("email", form.email);
      formData.append("password", form.password);
      if (form.phone) formData.append("phone", form.phone);
      formData.append("secretKey", form.secretKey);
      formData.append("schoolName", form.schoolName);
      if (form.schoolAddress)
        formData.append("schoolAddress", form.schoolAddress);
      if (form.schoolPhone) formData.append("schoolPhone", form.schoolPhone);
      if (form.schoolEmail) formData.append("schoolEmail", form.schoolEmail);
      if (form.schoolWebsite)
        formData.append("schoolWebsite", form.schoolWebsite);
      if (form.schoolMotto) formData.append("schoolMotto", form.schoolMotto);
      if (logo) formData.append("logo", logo);

      await register(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 focus:border-[#E89500]";

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0E0648] to-[#0a0430] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex items-center gap-12">
        {/* Left side - Hero */}
        <div className="hidden lg:flex flex-col items-center flex-1 animate-slide-left">
          <img
            src="/src/assets/hero.png"
            alt="Kara"
            className="w-64 h-64 object-contain mb-6"
          />
          <img
            src="/src/assets/karalogoWhite.png"
            alt="Kara"
            className="h-10 mb-2"
          />
          <p className="text-white/70 text-sm">School Management System</p>
        </div>

        {/* Right side - Form */}
        <div className="w-full max-w-lg">
          {/* Mobile Logo */}
          <div className="text-center mb-6 lg:hidden">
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
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-scale-in max-h-[85vh] overflow-y-auto hide-scrollbar">
            <h2 className="text-xl font-semibold text-gray-800 mb-1">
              Register Your School
            </h2>
            <p className="text-sm text-gray-500 mb-5">
              Create an admin account and set up your school
            </p>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Admin Details Section */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-[#0E0648] text-white rounded-full text-xs flex items-center justify-center">
                    1
                  </span>
                  Admin Details
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="admin@school.com"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Optional"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          minLength={6}
                          placeholder="Min 6 characters"
                          className={`${inputClass} pr-10`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Secret Key
                      </label>
                      <input
                        type="password"
                        name="secretKey"
                        value={form.secretKey}
                        onChange={handleChange}
                        required
                        placeholder="Admin secret key"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* School Details Section */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-[#0E0648] text-white rounded-full text-xs flex items-center justify-center">
                    2
                  </span>
                  School Details
                </h3>
                <div className="space-y-3">
                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      School Logo / Badge
                      <span className="text-gray-400 font-normal ml-1">
                        (optional)
                      </span>
                    </label>
                    {logoPreview ? (
                      <div className="relative w-24 h-24 rounded-xl border-2 border-gray-200 overflow-hidden group">
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="w-full h-full object-contain p-1"
                        />
                        <button
                          type="button"
                          onClick={removeLogo}
                          className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => logoRef.current?.click()}
                        className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-[#E89500] hover:text-[#E89500] transition-colors"
                      >
                        <Upload size={20} />
                        <span className="text-xs mt-1">Upload</span>
                      </button>
                    )}
                    <input
                      ref={logoRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      School Name
                    </label>
                    <input
                      type="text"
                      name="schoolName"
                      value={form.schoolName}
                      onChange={handleChange}
                      required
                      placeholder="Kara International School"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      School Motto
                      <span className="text-gray-400 font-normal ml-1">
                        (optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      name="schoolMotto"
                      value={form.schoolMotto}
                      onChange={handleChange}
                      placeholder="e.g. Excellence in Education"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        School Email
                        <span className="text-gray-400 font-normal ml-1">
                          (optional)
                        </span>
                      </label>
                      <input
                        type="email"
                        name="schoolEmail"
                        value={form.schoolEmail}
                        onChange={handleChange}
                        placeholder="info@school.com"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        School Phone
                        <span className="text-gray-400 font-normal ml-1">
                          (optional)
                        </span>
                      </label>
                      <input
                        type="text"
                        name="schoolPhone"
                        value={form.schoolPhone}
                        onChange={handleChange}
                        placeholder="+260 XXX XXX"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      School Address
                      <span className="text-gray-400 font-normal ml-1">
                        (optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      name="schoolAddress"
                      value={form.schoolAddress}
                      onChange={handleChange}
                      placeholder="123 School Street, City"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Website
                      <span className="text-gray-400 font-normal ml-1">
                        (optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      name="schoolWebsite"
                      value={form.schoolWebsite}
                      onChange={handleChange}
                      placeholder="https://school.com"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600] transition-all disabled:opacity-60 btn-press hover:shadow-lg hover:shadow-[#E89500]/25"
              >
                {loading ? "Creating Account..." : "Register School"}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-[#E89500] font-medium hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
