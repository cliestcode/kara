// src/pages/Profile.jsx
import { useState, useEffect, useRef } from "react";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import { Save, Lock, User, Camera } from "lucide-react";
import Select from "../components/Select";
import { useAlert } from "../contexts/AlertContext";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { showAlert, showError } = useAlert();
  const fileRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState({
    fullName: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    gender: "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Load profile from auth context (no GET /profile/me endpoint)
    if (user) {
      const p = user.profile || {};
      setProfile({
        fullName: p?.fullName || "",
        phone: p?.phone || "",
        address: p?.address || "",
        dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.split("T")[0] : "",
        gender: p?.gender || "",
      });
      setAvatarUrl(p?.avatarUrl || null);
    }
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate client-side
    if (!file.type.startsWith("image/")) {
      showError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError("Image must be under 5MB");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await api.post("/profile/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAvatarUrl(res.data.avatarUrl);
      await refreshUser();
      showAlert("Photo updated!", "success");
    } catch (err) {
      showError(err.response?.data?.error || "Upload failed");
    }
    setUploading(false);
    e.target.value = "";
  };

  const handleProfile = async (e) => {
    e.preventDefault();
    // Frontend validation for required fields
    if (!profile.fullName.trim()) {
      showError("Full Name cannot be empty.");
      return;
    }
    if (!profile.phone.trim()) {
      showError("Phone cannot be empty.");
      return;
    }
    if (!profile.gender) {
      showError("Gender cannot be empty.");
      return;
    }
    if (!profile.dateOfBirth) {
      showError("Date of Birth cannot be empty.");
      return;
    }
    if (!profile.address.trim()) {
      showError("Address cannot be empty.");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      await api.put("/profile/me", profile);
      showAlert("Profile updated successfully!", "success");
    } catch (err) {
      setMsg(err.response?.data?.error || "Error");
    }
    setLoading(false);
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showError("Passwords don't match");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      await api.put("/profile/me/password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      showAlert("Password changed successfully!", "success");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setMsg(err.response?.data?.error || "Error");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl">
      <div className="flex gap-2 bg-gray-100 rounded-xl p-0.5 mb-6 w-fit">
        {[
          { key: "profile", label: "Profile", icon: User },
          { key: "password", label: "Security", icon: Lock },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              setMsg("");
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm rounded-lg transition-colors ${tab === t.key ? "bg-white text-gray-800 shadow-sm font-medium" : "text-gray-500 hover:text-gray-700"}`}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm ${msg.includes("success") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
        >
          {msg}
        </div>
      )}

      {tab === "profile" ? (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          {/* Avatar upload */}
          <div className="flex items-center gap-5 mb-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-linear-to-br from-[#0E0648] to-[#0a0430] flex items-center justify-center ring-2 ring-gray-100">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-3xl font-bold">
                    {profile.fullName?.[0] || user?.email?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 rounded-2xl bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all cursor-pointer"
              >
                <Camera
                  size={22}
                  className="text-white opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </button>
              {uploading && (
                <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
                  <div className="flex gap-1">
                    <span className="loading-box w-1.25! h-3.5!" />
                    <span className="loading-box w-1.25! h-3.5! [animation-delay:0.15s]" />
                    <span className="loading-box w-1.25! h-3.5! [animation-delay:0.3s]" />
                  </div>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                {profile.fullName || user?.email}
              </h3>
              <p className="text-sm text-gray-500">
                {user?.role} • {user?.email}
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs text-[#E89500] hover:text-[#d08600] font-medium mt-1"
              >
                {avatarUrl ? "Change Photo" : "Upload Photo"}
              </button>
              <p className="text-[10px] text-gray-400 mt-0.5">
                JPEG, PNG or WebP • Max 5MB • ID card compatible
              </p>
            </div>
          </div>

          <form onSubmit={handleProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                value={profile.fullName}
                onChange={(e) =>
                  setProfile({ ...profile, fullName: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <Select
                  value={profile.gender}
                  onChange={(e) =>
                    setProfile({ ...profile, gender: e.target.value })
                  }
                  placeholder="—"
                  options={[
                    { value: "Male", label: "Male" },
                    { value: "Female", label: "Female" },
                    { value: "Other", label: "Other" },
                  ]}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) =>
                  setProfile({ ...profile, dateOfBirth: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                value={profile.address}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] disabled:opacity-60"
            >
              <Save size={16} /> {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Change Password
          </h3>
          <form onSubmit={handlePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: e.target.value,
                  })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: e.target.value,
                  })
                }
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-[#E89500] text-white text-sm rounded-xl hover:bg-[#d08600] disabled:opacity-60"
            >
              <Lock size={16} /> {loading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
