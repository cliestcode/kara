import { useState, useEffect, useRef } from "react";
import api from "../api/axios";

export default function SchoolSettings() {
  // ...existing code...
  // Upload handlers must be defined after state
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLogoUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("logo", file);
    try {
      const res = await api.post("/school/logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setLogoUrl(res.data.logoUrl);
      setSuccess("Logo uploaded successfully.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload logo.");
    } finally {
      setLogoUploading(false);
      logoInputRef.current.value = "";
    }
  };

  const handleCoatUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoatUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("logo", file);
    try {
      const res = await api.post("/school/coat-of-arms", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCoatOfArmsUrl(res.data.coatOfArmsUrl);
      setSuccess("Coat of arms uploaded successfully.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload coat of arms.");
    } finally {
      setCoatUploading(false);
      coatInputRef.current.value = "";
    }
  };
  const [form, setForm] = useState({
    schoolName: "",
    schoolAddress: "",
    schoolPhone: "",
    schoolEmail: "",
    schoolWebsite: "",
    schoolMotto: "",
  });
  const [logoUrl, setLogoUrl] = useState("");
  const [coatOfArmsUrl, setCoatOfArmsUrl] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);
  const [coatUploading, setCoatUploading] = useState(false);
  const logoInputRef = useRef();
  const coatInputRef = useRef();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get("/school")
      .then((res) => {
        const s = res.data;
        setForm({
          schoolName: s.name || "",
          schoolAddress: s.address || "",
          schoolPhone: s.phone || "",
          schoolEmail: s.email || "",
          schoolWebsite: s.website || "",
          schoolMotto: s.motto || "",
        });
        setLogoUrl(s.logoUrl || "");
        setCoatOfArmsUrl(s.coatOfArmsUrl || "");
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.error || "Failed to load school details.");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      await api.put("/school", {
        name: form.schoolName,
        address: form.schoolAddress,
        phone: form.schoolPhone,
        email: form.schoolEmail,
        website: form.schoolWebsite,
        motto: form.schoolMotto,
      });
      setSuccess("School details updated successfully.");
    } catch (e) {
      setError(e.response?.data?.error || "Failed to update school details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-8 rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-6 text-[#0E0648]">School Details</h2>
      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : error ? (
        <div className="text-red-600 text-center mb-4">{error}</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Logo upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School Logo
            </label>
            {logoUrl && (
              <img
                src={logoUrl}
                alt="School Logo"
                className="h-20 mb-2 rounded"
              />
            )}
            <input
              type="file"
              accept="image/*"
              ref={logoInputRef}
              onChange={handleLogoUpload}
              disabled={logoUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#E89500]/10 file:text-[#E89500]"
            />
            {logoUploading && (
              <div className="text-xs text-gray-400">Uploading...</div>
            )}
          </div>
          {/* Coat of Arms upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Coat of Arms
            </label>
            {coatOfArmsUrl && (
              <img
                src={coatOfArmsUrl}
                alt="Coat of Arms"
                className="h-20 mb-2 rounded"
              />
            )}
            <input
              type="file"
              accept="image/*"
              ref={coatInputRef}
              onChange={handleCoatUpload}
              disabled={coatUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#E89500]/10 file:text-[#E89500]"
            />
            {coatUploading && (
              <div className="text-xs text-gray-400">Uploading...</div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              School Name
            </label>
            <input
              name="schoolName"
              value={form.schoolName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              name="schoolAddress"
              value={form.schoolAddress}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              name="schoolPhone"
              value={form.schoolPhone}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              name="schoolEmail"
              type="email"
              value={form.schoolEmail}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Website
            </label>
            <input
              name="schoolWebsite"
              value={form.schoolWebsite}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motto
            </label>
            <input
              name="schoolMotto"
              value={form.schoolMotto}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#E89500]/20"
            />
          </div>
          {success && <div className="text-green-600 text-sm">{success}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-[#E89500] text-white rounded-xl text-sm font-medium hover:bg-[#d08600] transition-colors"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </div>
  );
}
