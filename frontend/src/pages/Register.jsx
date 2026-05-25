import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setApiKey("");
    setSubmitting(true);

    try {
      const registerResponse = await api.post("/users/register", form);
      setApiKey(registerResponse.data.apiKey);

      const loginResponse = await api.post("/users/login", {
        email: form.email,
        password: form.password,
      });

      login(loginResponse.data.developer);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="eyebrow">Developer Onboarding</span>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-copy">
          Register once, keep your API key safe, and start collecting logs from
          your apps.
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Your display name"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="dev@example.com"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Choose a secure password"
              required
            />
          </div>

          {error ? <p className="error-text">{error}</p> : null}
          {apiKey ? (
            <div className="api-key-box">
              Your API key was created successfully: {apiKey}
            </div>
          ) : null}

          <div className="actions">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Register"}
            </button>
          </div>
        </form>

        <div className="helper-link">
          <Link to="/login">Already have an account? Login</Link>
        </div>
      </section>
    </main>
  );
}
