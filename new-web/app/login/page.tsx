"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, Loader2 } from "lucide-react";
import { CircuitPattern } from "@/components/CircuitPattern";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      console.error("Login failed", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel - Brand */}
      <div
        className="relative lg:w-1/2 flex items-center justify-center p-8 lg:p-12 min-h-[300px] lg:min-h-screen"
        style={{ backgroundColor: "var(--morpheus-navy-base)" }}
      >
        <CircuitPattern />

        <div className="relative z-10 text-center max-w-md">
          <div className="flex items-center justify-center gap-3 mb-6">
            <ShieldCheck
              className="w-12 h-12"
              style={{ color: "var(--morpheus-cyan-glow)" }}
            />
            <h1
              className="text-white"
              style={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "2rem",
                fontWeight: 700,
              }}
            >
              Morpheus Desk
            </h1>
          </div>
          <p
            className="text-white/90"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.125rem",
              lineHeight: "1.75",
            }}
          >
            Your secure command center for intelligent support
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div
        className="lg:w-1/2 flex items-center justify-center p-8 lg:p-12"
        style={{ backgroundColor: "var(--morpheus-white-surface)" }}
      >
        <div className="w-full max-w-[480px]">
          {/* Form Header */}
          <div className="mb-8">
            <h2
              style={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "1.875rem",
                fontWeight: 600,
                color: "var(--morpheus-text-primary)",
                marginBottom: "0.5rem",
              }}
            >
              Welcome Back
            </h2>
            <p
              style={{
                color: "var(--morpheus-text-secondary)",
                fontSize: "1rem",
              }}
            >
              Please enter your details to sign in.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block mb-2"
                style={{
                  fontFamily: "Inter, sans-serif",
                  color: "var(--morpheus-text-primary)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-4 py-3 rounded-md transition-all duration-200"
                style={{
                  fontFamily: "Inter, sans-serif",
                  backgroundColor: "var(--morpheus-white-surface)",
                  border: "1px solid var(--morpheus-border-grey)",
                  color: "var(--morpheus-text-primary)",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--morpheus-cyan-glow)";
                  e.target.style.boxShadow =
                    "0 0 0 3px rgba(6, 182, 212, 0.15)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--morpheus-border-grey)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block mb-2"
                style={{
                  fontFamily: "Inter, sans-serif",
                  color: "var(--morpheus-text-primary)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-4 py-3 pr-12 rounded-md transition-all duration-200"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    backgroundColor: "var(--morpheus-white-surface)",
                    border: "1px solid var(--morpheus-border-grey)",
                    color: "var(--morpheus-text-primary)",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "var(--morpheus-cyan-glow)";
                    e.target.style.boxShadow =
                      "0 0 0 3px rgba(6, 182, 212, 0.15)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "var(--morpheus-border-grey)";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded hover:bg-gray-100 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff
                      className="w-5 h-5"
                      style={{ color: "var(--morpheus-text-secondary)" }}
                    />
                  ) : (
                    <Eye
                      className="w-5 h-5"
                      style={{ color: "var(--morpheus-text-secondary)" }}
                    />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <a
                href="#"
                className="transition-colors"
                style={{
                  fontSize: "0.875rem",
                  color: "var(--morpheus-cyan-glow)",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "var(--morpheus-cyan-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "var(--morpheus-cyan-glow)";
                }}
              >
                Forgot Password?
              </a>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-md transition-all duration-200"
              style={{
                fontFamily: "Poppins, sans-serif",
                backgroundColor: "var(--morpheus-cyan-glow)",
                color: "white",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "var(--morpheus-cyan-hover)";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow =
                  "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  "var(--morpheus-cyan-glow)";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing In...
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            {/* Sign Up Link */}
            <div className="text-center pt-4">
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "var(--morpheus-text-secondary)",
                }}
              >
                Don&apos;t have an account?{" "}
                <a
                  href="#"
                  className="transition-colors"
                  style={{
                    color: "var(--morpheus-cyan-glow)",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "var(--morpheus-cyan-hover)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "var(--morpheus-cyan-glow)";
                  }}
                >
                  Sign up
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
