'use client'
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, GraduationCap, AlertCircle, CircleDotDashed } from "lucide-react";
import axios from "axios";

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { mobile: mobile.trim() };
    setError("");
    setLoading(true);

    try {
      const resp = await axios.post("/api/auth", payload);
      const data = resp.data;

      if (data.token) {
        document.cookie = `adminToken=${data.token}; path=/`;
        router.push("/");
        return;
      }
      
      if (data.mobile) {
        router.push(`/report?mobile=${data.mobile}`);
        return;
      }

      setError(data.error || "Login failed");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Network error");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo / Title */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-md">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Report</h1>
          <p className="mt-1 text-sm text-gray-500">Enter your registered mobile number to view your report.</p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    setError("");
                  }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>
              {error && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center gap-2"
            >
              {loading ? <CircleDotDashed className="w-4 h-4 animate-spin" /> : null}
              {loading ? "" : "View My Report"}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}