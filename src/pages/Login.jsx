import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { getRoleFromToken } from "../services/auth";
import { FaEye, FaEyeSlash, FaUser, FaLock } from "react-icons/fa";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Username and Password required");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await api.post("/api/Auth/login", {
        username: username.trim(),
        password: password.trim(),
      });

      const token = res.data?.token;

      if (!token) {
        setError("Token not received from backend");
        return;
      }

      localStorage.setItem("token", token);

      const role = getRoleFromToken(token);

      if (role === "Admin") navigate("/admin");
      else if (role === "Staff") navigate("/staff");
      else if (role === "Student") navigate("/student");
      else setError("Role not recognized in token");
    } catch {
      setError("Invalid username/password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-left">
          <div className="login-brand">
            <div className="brand-logo">SM</div>
            <div className="brand-text">
              <h2>School Marksheet</h2>
              <p>Secure Portal</p>
            </div>
          </div>

          <h1 className="login-head">Welcome Back</h1>
          <p className="login-sub">
            Login to access Admin, Staff, and Student dashboards.
          </p>

          <div className="login-note">
            <div className="note-dot" />
            <span>Professional Dashboard UI</span>
          </div>
          <div className="login-note">
            <div className="note-dot" />
            <span>Role based navigation</span>
          </div>
          <div className="login-note">
            <div className="note-dot" />
            <span>Auto session expiry protection</span>
          </div>
        </div>

        <div className="login-card">
          <h3 className="card-title">Login</h3>
          <p className="card-subtitle">Enter your credentials to continue</p>

          <form onSubmit={handleLogin} className="login-form">
            <div className="field">
              <label htmlFor="username">Username</label>
              <div className="input-wrap">
                <span className="icon">
                  <FaUser />
                </span>
                <input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <span className="icon">
                  <FaLock />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle Password"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

            {error && <div className="error-box">{error}</div>}
          </form>
        </div>
      </div>
    </div>
  );
}
