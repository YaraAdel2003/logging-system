import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/axios";

const PAGE_SIZE = 10;
const CHART_COLORS = {
  INFO: "#0f766e",
  WARN: "#d97706",
  ERROR: "#dc2626",
};

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function levelBadgeClass(level) {
  if (level === "WARN") return "badge badge-warn";
  if (level === "ERROR") return "badge badge-error";
  return "badge badge-info";
}

export default function AppDetail() {
  const { name } = useParams();
  const [app, setApp] = useState(null);
  const [logs, setLogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [analytics, setAnalytics] = useState({
    breakdown: [],
    trend: [],
    totals: { INFO: 0, WARN: 0, ERROR: 0 },
  });
  const [filters, setFilters] = useState({
    message: "",
    level: "",
    sort: "recent",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadApp = async () => {
      try {
        const response = await api.get(`/applications/${name}`);
        setApp(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load application");
      }
    };

    loadApp();
  }, [name]);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const response = await api.get(`/applications/${name}/analytics`);
        setAnalytics(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load analytics");
      }
    };

    loadAnalytics();
  }, [name]);

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/applications/${name}/logs`, {
          params: {
            page: currentPage,
            limit: PAGE_SIZE,
            sort: filters.sort,
            ...(filters.level ? { level: filters.level } : {}),
            ...(filters.message ? { message: filters.message } : {}),
          },
        });

        setLogs(response.data.logs);
        setTotalPages(response.data.totalPages || 1);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load logs");
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, [currentPage, filters, name]);

  const handleFilterChange = (event) => {
    setCurrentPage(1);
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const countByLevel = analytics.totals;
  const hasBreakdownData = analytics.breakdown.some((item) => item.value > 0);
  const hasTrendData = analytics.trend.length > 0;

  return (
    <main className="page">
      <Link className="breadcrumbs" to="/dashboard">
        Back to dashboard
      </Link>

      <header className="page-header">
        <div>
          <span className="eyebrow">Application Details</span>
          <h1 className="page-title">{app?.name || name}</h1>
          <p className="muted">
            Default sorting is by most recently logged. Use the controls below
            to filter and reorder the table.
          </p>
        </div>
      </header>

      <section className="stats-grid">
        <article className="card">
          <p className="stat-label">INFO logs</p>
          <p className="stat-value">{countByLevel.INFO}</p>
        </article>
        <article className="card">
          <p className="stat-label">WARN logs</p>
          <p className="stat-value">{countByLevel.WARN}</p>
        </article>
        <article className="card">
          <p className="stat-label">ERROR logs</p>
          <p className="stat-value">{countByLevel.ERROR}</p>
        </article>
      </section>

      <section className="chart-grid">
        <article className="panel">
          <div className="chart-header">
            <div>
              <h2 style={{ margin: 0 }}>Log level ratio</h2>
              <p className="muted">INFO vs WARN vs ERROR across the project.</p>
            </div>
          </div>

          {hasBreakdownData ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={analytics.breakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {analytics.breakdown.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[entry.name]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">No chart data yet for this application.</div>
          )}
        </article>

        <article className="panel">
          <div className="chart-header">
            <div>
              <h2 style={{ margin: 0 }}>Daily log trend</h2>
              <p className="muted">
                Number of sent logs per day, split by level.
              </p>
            </div>
          </div>

          {hasTrendData ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={analytics.trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7e8e3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="INFO"
                    stroke={CHART_COLORS.INFO}
                    strokeWidth={3}
                  />
                  <Line
                    type="monotone"
                    dataKey="WARN"
                    stroke={CHART_COLORS.WARN}
                    strokeWidth={3}
                  />
                  <Line
                    type="monotone"
                    dataKey="ERROR"
                    stroke={CHART_COLORS.ERROR}
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">Daily trend will appear after logs are sent.</div>
          )}
        </article>
      </section>

      <section className="panel">
        <div className="filters-grid">
          <div className="field">
            <label htmlFor="message">Search by message</label>
            <input
              id="message"
              name="message"
              value={filters.message}
              onChange={handleFilterChange}
              placeholder="Type part of a log message"
            />
          </div>

          <div className="field">
            <label htmlFor="level">Filter by level</label>
            <select
              id="level"
              name="level"
              value={filters.level}
              onChange={handleFilterChange}
            >
              <option value="">All levels</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="sort">Sort logs</label>
            <select
              id="sort"
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
            >
              <option value="recent">Most recent</option>
              <option value="count">Most occurred</option>
            </select>
          </div>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <div className="table-wrap">
          <div className="table-meta">
            <div className="muted">
              {loading
                ? "Loading logs..."
                : `Showing page ${currentPage} of ${totalPages}`}
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Message</th>
                  <th>Level</th>
                  <th>Count</th>
                  <th>First occurrence</th>
                  <th>Last occurrence</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td>{log.message}</td>
                    <td>
                      <span className={levelBadgeClass(log.level)}>
                        {log.level}
                      </span>
                    </td>
                    <td>{log.count}</td>
                    <td>{formatDate(log.createdAt)}</td>
                    <td>{formatDate(log.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && logs.length === 0 ? (
            <div className="empty-state">
              No logs matched the current filters for this application.
            </div>
          ) : null}

          <div className="pagination">
            <span className="muted">
              Logs are paginated by {PAGE_SIZE} per the task requirement.
            </span>
            <div className="pagination-controls">
              <button
                className="button-secondary"
                type="button"
                disabled={currentPage <= 1 || loading}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                Previous
              </button>
              <span>
                {currentPage} / {totalPages}
              </span>
              <button
                className="button-secondary"
                type="button"
                disabled={currentPage >= totalPages || loading}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
