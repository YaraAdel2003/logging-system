import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function formatDate(value) {
  return new Date(value).toLocaleString();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apps, setApps] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadApplications = async () => {
    setLoading(true);
    try {
      const response = await api.get("/applications");
      setApps(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/applications", { name });
      setName("");
      await loadApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create application");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (appName) => {
    const confirmed = window.confirm(
      `Delete "${appName}" and all of its logs?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await api.delete(`/applications/${appName}`);
      await loadApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete application");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <span className="eyebrow">Developer Dashboard</span>
          <h1 className="page-title">Monitor everything you ship</h1>
          <p className="muted">
            Create applications, inspect their logs, and keep your API key ready
            for integration.
          </p>
        </div>

        <div className="page-header-actions">
          <button className="button-ghost" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="hero-grid">
        <article className="panel">
          <p className="stat-label">Signed in as</p>
          <h2>{user?.username}</h2>
          <p className="muted">{user?.email}</p>

          <div className="api-key-box">{user?.apiKey}</div>
        </article>

        <article className="panel">
          <p className="stat-label">Create a new application</p>
          <form className="create-form" onSubmit={handleCreate}>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Unique app name without spaces"
              required
            />
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create App"}
            </button>
          </form>
          <p className="muted" style={{ marginTop: 10 }}>
            Use the same name later from your SDK when sending logs.
          </p>
        </article>
      </section>

      <section className="stats-grid">
        <article className="card">
          <p className="stat-label">Applications</p>
          <p className="stat-value">{apps.length}</p>
        </article>
        <article className="card">
          <p className="stat-label">Account API key</p>
          <p className="stat-value">{user?.apiKey ? "Ready" : "Missing"}</p>
        </article>
        <article className="card">
          <p className="stat-label">Dashboard status</p>
          <p className="stat-value">Live</p>
        </article>
      </section>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="panel">
        <div className="page-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Your applications</h2>
            <p className="muted">
              Click any application to view its logs and details.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : apps.length === 0 ? (
          <div className="empty-state">
            No applications yet. Create your first one to get started.
          </div>
        ) : (
          <div className="app-list">
            {apps.map((app) => (
              <article className="app-item" key={app._id}>
                <div>
                  <strong>{app.name}</strong>
                  <p>Created at {formatDate(app.createdAt)}</p>
                </div>

                <div className="actions">
                  <Link className="button-secondary" to={`/apps/${app.name}`}>
                    Open
                  </Link>
                  <button
                    className="button-danger"
                    type="button"
                    onClick={() => handleDelete(app.name)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
