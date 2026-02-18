import React, { useEffect, useState } from "react";
import { ICO } from "../../Utils/Configs";
import { showSuccessToast } from "../../Utils/toast";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    if (!email || !password) {
      return "Email and password are required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      console.log(`${ICO.SERVER_URL}/api/admin/login`, "login url");


      const res = await fetch(`${ICO.SERVER_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log(data, 'data')
      if (res.ok && data?.data.token) {
        sessionStorage.setItem("__token", data.data.token);
        showSuccessToast("Login Successful... redirecting to Dashboard");
        setTimeout(() => {
          window.location.href = "/admin/dashboard";
        }, 800);
      } else {
        setError(data?.msg || "Invalid login credentials.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Image Section */}
      <div className="hidden lg:flex w-1/2 bg-[#040203] items-center justify-center">
        <img
          src="https://www.shutterstock.com/image-vector/admin-login-blue-gradient-concept-600nw-2290956903.jpg"
          alt="Admin Illustration"
          className="object-cover w-full h-full"
        />
      </div>

      {/* Right Login Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#040203]">
        <div className="w-full max-w-md p-8 rounded-2xl shadow-xl border border-white/10 glow-style">
          <h2 className="text-3xl font-bold text-center text-white mb-6">
            Admin Login
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-white"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                className="mt-1 block w-full px-4 py-2 text-white bg-[#040203] border border-white/10 rounded-lg shadow-sm focus:ring-[#53A5A7] focus:border-[#53A5A7]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-white"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                className="mt-1 block w-full px-4 py-2 text-white bg-[#040203] border border-white/10 rounded-lg shadow-sm focus:ring-[#53A5A7] focus:border-[#53A5A7]"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 font-medium">{error}</p>
            )}

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  name="remember"
                  className="form-checkbox text-[#53A5A7]"
                />
                <span className="ml-2 text-sm text-white">Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center bg-[#53A5A7] hover:bg-[#53A5A7]/90 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 ${loading ? "opacity-70 cursor-not-allowed" : ""}
                }`}
            >
              {loading ? (
                <svg
                  className="animate-spin h-5 w-5 mr-2 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              ) : null}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
