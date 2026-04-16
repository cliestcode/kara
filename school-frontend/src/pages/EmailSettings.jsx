// src/pages/EmailSettings.jsx
import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAlert } from "../contexts/AlertContext";
import {
  Mail,
  MessageSquare,
  CheckCircle,
  XCircle,
  Send,
  RefreshCw,
  Loader2,
  Bell,
  Smartphone,
} from "lucide-react";

export default function EmailSettings() {
  const { showAlert } = useAlert();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const [testingEmail, setTestingEmail] = useState(false);
  const [testingSms, setTestingSms] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingSms, setSendingSms] = useState(false);
  const [sendingGateway, setSendingGateway] = useState(false);
  const [testingGateway, setTestingGateway] = useState(false);

  const [testEmail, setTestEmail] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [testGatewayPhone, setTestGatewayPhone] = useState("");
  const [emailResult, setEmailResult] = useState(null);
  const [smsResult, setSmsResult] = useState(null);
  const [gatewayResult, setGatewayResult] = useState(null);
  const [gatewayStats, setGatewayStats] = useState(null);

  useEffect(() => {
    fetchStatus();
  }, []);

  async function fetchStatus() {
    setLoading(true);
    try {
      const [statusRes, statsRes] = await Promise.all([
        api.get("/email-settings/status"),
        api.get("/sms-gateway/stats").catch(() => ({ data: null })),
      ]);
      setStatus(statusRes.data);
      setGatewayStats(statsRes.data);
    } catch {
      showAlert("Failed to load notification settings", "error");
    }
    setLoading(false);
  }

  async function handleTestEmailConnection() {
    setTestingEmail(true);
    setEmailResult(null);
    try {
      const { data } = await api.post("/email-settings/test-email-connection");
      setEmailResult(data);
      showAlert(
        data.ok ? "SMTP connection successful!" : "SMTP connection failed!",
        data.ok ? "success" : "error",
      );
    } catch (err) {
      setEmailResult({
        ok: false,
        error: err.response?.data?.error || "Connection failed",
      });
      console.error(err);
      showAlert("Email connection test failed", "error");
    }
    setTestingEmail(false);
  }

  async function handleTestSmsConnection() {
    setTestingSms(true);
    setSmsResult(null);
    try {
      const { data } = await api.post("/email-settings/test-sms-connection");
      setSmsResult(data);
      showAlert(
        data.ok ? "Twilio connection successful!" : "Twilio connection failed!",
        data.ok ? "success" : "error",
      );
    } catch (err) {
      setSmsResult({
        ok: false,
        error: err.response?.data?.error || "Connection failed",
      });
      console.error(err);
      showAlert("SMS connection test failed", "error");
    }
    setTestingSms(false);
  }

  async function handleSendTestEmail(e) {
    e.preventDefault();
    if (!testEmail) return;
    setSendingEmail(true);
    try {
      const { data } = await api.post("/email-settings/send-test-email", {
        to: testEmail,
      });
      showAlert(
        data.status === "SENT" ? "Test email sent!" : "Email not configured",
        data.status === "SENT" ? "success" : "error",
      );
    } catch (err) {
      console.error(err);
      showAlert("Failed to send test email", "error");
    }
    setSendingEmail(false);
  }

  async function handleSendTestSms(e) {
    e.preventDefault();
    if (!testPhone) return;
    setSendingSms(true);
    try {
      const { data } = await api.post("/email-settings/send-test-sms", {
        to: testPhone,
      });
      showAlert(
        data.status !== "NOT_CONFIGURED"
          ? "Test SMS sent!"
          : "SMS not configured",
        data.status !== "NOT_CONFIGURED" ? "success" : "error",
      );
    } catch (err) {
      console.error(err);
      showAlert("Failed to send test SMS", "error");
    }
    setSendingSms(false);
  }

  async function handleTestGatewayConnection() {
    setTestingGateway(true);
    setGatewayResult(null);
    try {
      const { data } = await api.post("/sms-gateway/test-connection");
      setGatewayResult(data);
      showAlert(
        data.ok
          ? "Gateway connection successful!"
          : "Gateway connection failed!",
        data.ok ? "success" : "error",
      );
    } catch (err) {
      setGatewayResult({
        ok: false,
        error: err.response?.data?.error || "Connection failed",
      });
      console.error(err);
      showAlert("Gateway connection test failed", "error");
    }
    setTestingGateway(false);
  }

  async function handleSendTestGateway(e) {
    e.preventDefault();
    if (!testGatewayPhone) return;
    setSendingGateway(true);
    try {
      const { data } = await api.post("/sms-gateway/test", {
        to: testGatewayPhone,
      });
      showAlert(
        data.status === "SENT"
          ? "Test SMS sent via Android phone!"
          : data.status === "FAILED"
            ? "Failed to send via Android phone"
            : "Gateway not configured",
        data.status === "SENT" ? "success" : "error",
      );
      // Refresh stats
      api
        .get("/sms-gateway/stats")
        .then((r) => setGatewayStats(r.data))
        .catch(() => {});
    } catch (err) {
      console.error(err);
      showAlert("Failed to send test SMS", "error");
    }
    setSendingGateway(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#E89500]" />
      </div>
    );
  }

  function StatusBadge({ ok, label }) {
    return (
      <div
        className={`flex items-center gap-2 ${ok ? "text-green-600" : "text-red-500"}`}
      >
        {ok ? (
          <CheckCircle className="w-5 h-5" />
        ) : (
          <XCircle className="w-5 h-5" />
        )}
        <span className="font-medium">{label}</span>
      </div>
    );
  }

  function ResultBanner({ result }) {
    if (!result) return null;
    return (
      <div
        className={`mt-4 flex items-center gap-2 p-3 rounded-lg ${result.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
      >
        {result.ok ? (
          <CheckCircle className="w-5 h-5" />
        ) : (
          <XCircle className="w-5 h-5" />
        )}
        <span className="text-sm font-medium">
          {result.ok
            ? `Connection successful!${result.friendlyName ? ` (${result.friendlyName})` : ""}`
            : `Failed: ${result.error}`}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Bell className="w-6 h-6 text-[#E89500]" />
        <h1 className="text-2xl font-bold text-[#0E0648]">
          Notification Settings
        </h1>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <div className="flex items-center gap-2 mb-3">
            <Mail className="w-5 h-5 text-[#0E0648]" />
            <h3 className="font-semibold text-[#0E0648]">Email (SMTP)</h3>
          </div>
          <StatusBadge
            ok={status?.emailConfigured}
            label={
              status?.emailConfigured ? "Configured & ready" : "Not configured"
            }
          />
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <div className="flex items-center gap-2 mb-3">
            <Smartphone className="w-5 h-5 text-[#0E0648]" />
            <h3 className="font-semibold text-[#0E0648]">SMS Gateway</h3>
          </div>
          <StatusBadge
            ok={status?.smsGatewayConfigured}
            label={
              status?.smsGatewayConfigured
                ? "Configured & ready"
                : "Not configured"
            }
          />
          {gatewayStats && status?.smsGatewayConfigured && (
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-0.5 bg-yellow-50 text-yellow-600 rounded-full">
                {gatewayStats.pending} pending
              </span>
              <span className="px-2 py-0.5 bg-green-50 text-green-600 rounded-full">
                {gatewayStats.delivered} delivered
              </span>
              <span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-full">
                {gatewayStats.failed} failed
              </span>
            </div>
          )}
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-5 h-5 text-[#0E0648]" />
            <h3 className="font-semibold text-[#0E0648]">SMS (Twilio)</h3>
          </div>
          <StatusBadge
            ok={status?.smsConfigured}
            label={
              status?.smsConfigured ? "Configured & ready" : "Not configured"
            }
          />
          {status?.smsGatewayConfigured && (
            <p className="text-[10px] text-gray-400 mt-2">
              Twilio is the fallback — Gateway is preferred
            </p>
          )}
        </div>
      </div>

      {/* Email Testing */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center gap-2 mb-4">
          <Mail className="w-5 h-5 text-[#E89500]" />
          <h2 className="text-lg font-semibold text-[#0E0648]">
            Email Testing
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <button
            onClick={handleTestEmailConnection}
            disabled={testingEmail || !status?.emailConfigured}
            className="flex items-center gap-2 px-4 py-2 bg-[#0E0648] text-white rounded-lg hover:bg-[#1a0f6e] disabled:opacity-50 transition-colors"
          >
            {testingEmail ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {testingEmail ? "Testing..." : "Test Connection"}
          </button>
        </div>

        <ResultBanner result={emailResult} />

        <form
          onSubmit={handleSendTestEmail}
          className="flex flex-col sm:flex-row gap-3 mt-4"
        >
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="recipient@example.com"
            required
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E89500] focus:border-transparent outline-none"
          />
          <button
            type="submit"
            disabled={sendingEmail || !status?.emailConfigured || !testEmail}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#E89500] text-white rounded-lg hover:bg-[#d08600] disabled:opacity-50 transition-colors"
          >
            {sendingEmail ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {sendingEmail ? "Sending..." : "Send Test Email"}
          </button>
        </form>
      </div>

      {/* SMS Gateway Testing */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center gap-2 mb-2">
          <Smartphone className="w-5 h-5 text-[#E89500]" />
          <h2 className="text-lg font-semibold text-[#0E0648]">
            SMS Gateway (Android Phone)
          </h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Uses an Android phone with a local SIM card to send SMS. No
          third-party service fees — only your SIM's SMS bundle cost.
        </p>

        {!status?.smsGatewayConfigured ? (
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 font-medium mb-2">
              Setup Instructions:
            </p>
            <ol className="text-xs text-gray-500 space-y-1.5 list-decimal list-inside">
              <li>
                Install{" "}
                <a
                  href="https://github.com/capcom6/android-sms-gateway"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E89500] underline"
                >
                  Android SMS Gateway
                </a>{" "}
                app on any Android phone
              </li>
              <li>Insert a SIM card with an SMS bundle</li>
              <li>
                Open the app, choose <strong>Local Server</strong>, set a
                username &amp; password, and start the server
              </li>
              <li>
                Note the phone's IP address and server port (e.g.{" "}
                <code className="bg-gray-200 px-1 rounded">
                  192.168.x.x:8080
                </code>
                )
              </li>
              <li>
                Add these to your{" "}
                <code className="bg-gray-200 px-1 rounded">.env</code>:{" "}
                <code className="bg-gray-200 px-1 rounded text-[10px] block mt-1">
                  SMS_GATEWAY_URL=http://phone-ip:port
                  <br />
                  SMS_GATEWAY_USER=your_username
                  <br />
                  SMS_GATEWAY_PASS=your_password
                </code>
              </li>
              <li>Restart the server and the gateway will be active</li>
            </ol>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <button
                onClick={handleTestGatewayConnection}
                disabled={testingGateway}
                className="flex items-center gap-2 px-4 py-2 bg-[#0E0648] text-white rounded-lg hover:bg-[#1a0f6e] disabled:opacity-50 transition-colors"
              >
                {testingGateway ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                {testingGateway ? "Testing..." : "Test Connection"}
              </button>
            </div>

            <ResultBanner result={gatewayResult} />

            {gatewayStats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
                {[
                  {
                    label: "Pending",
                    value: gatewayStats.pending,
                    color: "text-yellow-600 bg-yellow-50",
                  },
                  {
                    label: "Sent",
                    value: gatewayStats.sent,
                    color: "text-[#E89500] bg-[#E89500]/10",
                  },
                  {
                    label: "Delivered",
                    value: gatewayStats.delivered,
                    color: "text-green-600 bg-green-50",
                  },
                  {
                    label: "Failed",
                    value: gatewayStats.failed,
                    color: "text-red-600 bg-red-50",
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className={`rounded-lg p-3 text-center ${s.color}`}
                  >
                    <p className="text-2xl font-bold">{s.value}</p>
                    <p className="text-xs font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSendTestGateway}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="tel"
                value={testGatewayPhone}
                onChange={(e) => setTestGatewayPhone(e.target.value)}
                placeholder="0971234567"
                required
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E89500] focus:border-transparent outline-none"
              />
              <button
                type="submit"
                disabled={sendingGateway || !testGatewayPhone}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-[#E89500] text-white rounded-lg hover:bg-[#d08600] disabled:opacity-50 transition-colors"
              >
                {sendingGateway ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {sendingGateway ? "Queuing..." : "Send Test SMS"}
              </button>
            </form>
          </>
        )}
      </div>

      {/* SMS Testing (Twilio) */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-[#E89500]" />
          <h2 className="text-lg font-semibold text-[#0E0648]">
            SMS Testing (Twilio)
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <button
            onClick={handleTestSmsConnection}
            disabled={testingSms || !status?.smsConfigured}
            className="flex items-center gap-2 px-4 py-2 bg-[#0E0648] text-white rounded-lg hover:bg-[#1a0f6e] disabled:opacity-50 transition-colors"
          >
            {testingSms ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {testingSms ? "Testing..." : "Test Connection"}
          </button>
        </div>

        <ResultBanner result={smsResult} />

        <form
          onSubmit={handleSendTestSms}
          className="flex flex-col sm:flex-row gap-3 mt-4"
        >
          <input
            type="tel"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="+260971234567"
            required
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#E89500] focus:border-transparent outline-none"
          />
          <button
            type="submit"
            disabled={sendingSms || !status?.smsConfigured || !testPhone}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#E89500] text-white rounded-lg hover:bg-[#d08600] disabled:opacity-50 transition-colors"
          >
            {sendingSms ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {sendingSms ? "Sending..." : "Send Test SMS"}
          </button>
        </form>
      </div>

      {/* Active Notifications */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-[#0E0648] mb-4">
          Active Notifications
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          These events trigger both email and SMS notifications when the
          respective services are configured:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              label: "Welcome Message",
              desc: "Sent when a user is registered",
              channels: "Email + SMS",
            },
            {
              label: "Fee Assigned",
              desc: "Sent to parents when a new fee is created",
              channels: "Email + SMS",
            },
            {
              label: "Payment Confirmation",
              desc: "Sent to parents when a payment is recorded",
              channels: "Email + SMS",
            },
            {
              label: "Attendance Alert",
              desc: "Sent to parents when student is marked absent",
              channels: "Email + SMS",
            },
            {
              label: "Grade Report",
              desc: "Sent to parents when a grade is recorded",
              channels: "Email + SMS",
            },
            {
              label: "Announcements",
              desc: "Broadcast to all targeted users",
              channels: "Email + SMS",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <CheckCircle className="w-5 h-5 text-[#E89500] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#0E0648] text-sm">
                  {item.label}
                </p>
                <p className="text-xs text-gray-500">{item.desc}</p>
                <p className="text-xs text-[#E89500] font-medium mt-1">
                  {item.channels}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
