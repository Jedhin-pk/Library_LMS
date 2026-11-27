import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, type Book } from "../../../services/bookService";
import { getCirculationRecords, type CirculationRecord } from "../../../services/circulationService";
import { getCurrentRole, hasPagePermission } from "../../../services/authService";
import { getUsers, type User } from "../../../services/userService";

type MonthSummary = {
  key: string;
  label: string;
  issued: number;
  returned: number;
};

type Activity = {
  id: string;
  message: string;
  detail: string;
  date: string;
  type: "checkout" | "return" | "member";
};

const Dashboard: React.FC = () => {
  const [books, setBooks] = useState<Book[] | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [records, setRecords] = useState<CirculationRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [chartExpanded, setChartExpanded] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const canViewBooks = hasPagePermission("Books");
  const canViewMembers = hasPagePermission("Members");
  const canViewCirculation = hasPagePermission("Circulation");
  const role = getCurrentRole();

  useEffect(() => {
    let current = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      const [booksResult, usersResult, circulationResult] = await Promise.allSettled([
        canViewBooks ? getBooks() : Promise.resolve(null),
        canViewMembers ? getUsers() : Promise.resolve(null),
        canViewCirculation ? getCirculationRecords() : Promise.resolve(null),
      ]);

      if (!current) return;

      const failedRequests: string[] = [];
      if (booksResult.status === "fulfilled") {
        setBooks(booksResult.value?.data ?? null);
      } else {
        setBooks(null);
        failedRequests.push("book");
      }

      if (usersResult.status === "fulfilled") {
        setUsers(usersResult.value?.data ?? null);
      } else {
        setUsers(null);
        failedRequests.push("member");
      }

      if (circulationResult.status === "fulfilled") {
        setRecords(circulationResult.value?.data ?? null);
      } else {
        setRecords(null);
        failedRequests.push("borrowing");
      }

      if (failedRequests.length > 0) {
        setError(`Could not load ${failedRequests.join(", ")} dashboard data. Check the API and refresh.`);
      }
      setLoading(false);
    };

    void loadDashboard();
    return () => { current = false; };
  }, [canViewBooks, canViewMembers, canViewCirculation, retry]);

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  const members = useMemo(
    () => users?.filter(user => isMemberRole(user.role)) ?? null,
    [users],
  );
  const activeIssues = useMemo(
    () => records?.filter(record => !record.returnedAt && record.active !== -1) ?? null,
    [records],
  );
  const overdueCount = useMemo(() => {
    if (!activeIssues) return null;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return activeIssues.filter(record => {
      const dueDate = new Date(record.dueAt);
      return !Number.isNaN(dueDate.getTime())
        && new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate()).getTime() < today;
    }).length;
  }, [activeIssues, now]);

  const monthlySummary = useMemo(
    () => buildMonthlySummary(records, now, chartExpanded ? 12 : 6),
    [records, now, chartExpanded],
  );
  const recentActivities = useMemo(
    () => buildRecentActivities(records, members),
    [records, members],
  );

  const displayName = role === "SuperAdmin" ? "Super Admin" : role || "Admin";

  return (
    <div className="container-fluid dashboard-overview">
      <div className="dashboard-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Welcome back, {displayName}!</p>
        </div>
        <button
          type="button"
          className="dashboard-refresh"
          onClick={() => setRetry(value => value + 1)}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <div className="alert alert-danger dashboard-error" role="alert">{error}</div>}

      <div className="dashboard-metrics">
        {canViewBooks && (
          <MetricCard
            icon="▤"
            tone="blue"
            label="Total Books"
            value={loading ? "—" : books?.length ?? "—"}
            to="/dashboard/books"
          />
        )}
        {canViewMembers && (
          <MetricCard
            icon="♧"
            tone="green"
            label="Members"
            value={loading ? "—" : members?.length ?? "—"}
            to="/dashboard/members"
          />
        )}
        {canViewCirculation && (
          <>
            <MetricCard
              icon="▣"
              tone="amber"
              label="Books Issued"
              value={loading ? "—" : activeIssues?.length ?? "—"}
              to="/dashboard/circulation"
            />
            <MetricCard
              icon="◷"
              tone="red"
              label="Overdue"
              value={loading ? "—" : overdueCount ?? "—"}
              to="/dashboard/circulation"
            />
          </>
        )}
      </div>

      {canViewCirculation && (
        <section className="dashboard-panel borrowing-panel" aria-labelledby="borrowing-heading">
          <div className="dashboard-panel-heading">
            <div>
              <h3 id="borrowing-heading">Borrowing Statistics</h3>
              <p>Monthly overview</p>
            </div>
            <span className="dashboard-period">{chartExpanded ? "12 months" : "6 months"}</span>
          </div>

          <div className="dashboard-chart-legend">
            <span><i className="legend-dot legend-issued" />Issued</span>
            <span><i className="legend-dot legend-returned" />Returned</span>
          </div>

          {loading && !records ? (
            <div className="dashboard-chart-empty" role="status">Loading borrowing activity...</div>
          ) : monthlySummary.length > 0 ? (
            <BorrowingChart months={monthlySummary} />
          ) : (
            <div className="dashboard-chart-empty">No borrowing data available yet.</div>
          )}

          <div className="dashboard-chart-action">
            <button type="button" onClick={() => setChartExpanded(value => !value)}>
              {chartExpanded ? "Show fewer months" : "Expand chart"}
            </button>
          </div>

          <div className="dashboard-month-table-wrap">
            <table className="dashboard-month-table">
              <thead>
                <tr><th scope="col">Month</th><th scope="col">Issued</th><th scope="col">Returned</th></tr>
              </thead>
              <tbody>
                {monthlySummary.slice(-5).map(month => (
                  <tr key={month.key}>
                    <th scope="row">{month.label}</th>
                    <td>{month.issued}</td>
                    <td>{month.returned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link className="dashboard-report-link" to="/dashboard/reports">View circulation report</Link>
        </section>
      )}

      {(canViewMembers || canViewCirculation) && (
        <section className="dashboard-panel activities-panel" aria-labelledby="activities-heading">
          <div className="dashboard-panel-heading">
            <div>
              <h3 id="activities-heading">Recent Activities</h3>
              <p>Latest library updates</p>
            </div>
          </div>

          {loading && !users && !records ? (
            <div className="dashboard-activity-empty" role="status">Loading recent activity...</div>
          ) : recentActivities.length > 0 ? (
            <ul className="dashboard-activity-list">
              {recentActivities.map(activity => (
                <li className="dashboard-activity" key={activity.id}>
                  <span className={`activity-icon activity-${activity.type}`} aria-hidden="true">
                    {activity.type === "checkout" ? "↗" : activity.type === "return" ? "↙" : "+"}
                  </span>
                  <div className="activity-content">
                    <p>{activity.message}</p>
                    <span>{activity.detail}</span>
                  </div>
                  <time dateTime={activity.date}>{formatActivityDate(activity.date)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <div className="dashboard-activity-empty">No recent activity yet.</div>
          )}
        </section>
      )}
    </div>
  );
};

function MetricCard({
  icon,
  tone,
  label,
  value,
  to,
}: {
  icon: string;
  tone: string;
  label: string;
  value: string | number;
  to: string;
}) {
  return (
    <Link className={`dashboard-metric-card metric-${tone}`} to={to}>
      <span className="metric-icon" aria-hidden="true">{icon}</span>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
    </Link>
  );
}

function BorrowingChart({ months }: { months: MonthSummary[] }) {
  const maxValue = Math.max(1, ...months.flatMap(month => [month.issued, month.returned]));
  const left = 38;
  const right = 624;
  const baseline = 166;
  const chartHeight = 126;
  const step = (right - left) / months.length;
  const barWidth = Math.min(24, step * 0.28);
  const gap = Math.min(5, step * 0.08);

  return (
    <div className="dashboard-chart">
      <svg viewBox="0 0 640 208" role="img" aria-label="Monthly books issued and returned">
        {[0, 0.5, 1].map(fraction => {
          const y = baseline - chartHeight * fraction;
          return <line key={fraction} className="chart-grid-line" x1={left} x2={right} y1={y} y2={y} />;
        })}
        {months.map((month, index) => {
          const center = left + step * (index + 0.5);
          const issuedHeight = (month.issued / maxValue) * chartHeight;
          const returnedHeight = (month.returned / maxValue) * chartHeight;
          return (
            <g key={month.key}>
              <rect
                className="chart-bar chart-bar-issued"
                x={center - barWidth - gap / 2}
                y={baseline - issuedHeight}
                width={barWidth}
                height={issuedHeight}
                rx="1"
              />
              <rect
                className="chart-bar chart-bar-returned"
                x={center + gap / 2}
                y={baseline - returnedHeight}
                width={barWidth}
                height={returnedHeight}
                rx="1"
              />
              <text className="chart-month-label" x={center} y="194" textAnchor="middle">{month.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function buildMonthlySummary(records: CirculationRecord[] | null, now: Date, count: number): MonthSummary[] {
  if (!records) return [];

  const months: MonthSummary[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    months.push({
      key: monthKey(date),
      label: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
      issued: 0,
      returned: 0,
    });
  }

  const summaries = new Map(months.map(month => [month.key, month]));
  for (const record of records) {
    const checkedOutAt = new Date(record.checkedOutAt);
    if (!Number.isNaN(checkedOutAt.getTime())) {
      const month = summaries.get(monthKey(checkedOutAt));
      if (month) month.issued++;
    }

    if (record.returnedAt) {
      const returnedAt = new Date(record.returnedAt);
      if (!Number.isNaN(returnedAt.getTime())) {
        const month = summaries.get(monthKey(returnedAt));
        if (month) month.returned++;
      }
    }
  }

  return months;
}

function buildRecentActivities(
  records: CirculationRecord[] | null,
  members: User[] | null,
): Activity[] {
  const activities: Activity[] = [];

  for (const record of records ?? []) {
    const memberName = [record.firstName, record.lastName].filter(Boolean).join(" ")
      || record.username
      || `Member #${record.userId}`;
    const bookTitle = record.bookTitle || `Book #${record.bookId}`;
    activities.push({
      id: `checkout-${record.circulationRecordId}`,
      message: `${memberName} borrowed a book`,
      detail: bookTitle,
      date: record.checkedOutAt,
      type: "checkout",
    });

    if (record.returnedAt) {
      activities.push({
        id: `return-${record.circulationRecordId}`,
        message: `${memberName} returned a book`,
        detail: bookTitle,
        date: record.returnedAt,
        type: "return",
      });
    }
  }

  for (const member of members ?? []) {
    if (!member.createdDate) continue;
    activities.push({
      id: `member-${member.userId}`,
      message: "New member registered",
      detail: [member.firstName, member.lastName].filter(Boolean).join(" ") || member.username || `Member #${member.userId}`,
      date: member.createdDate,
      type: "member",
    });
  }

  return activities
    .filter(activity => !Number.isNaN(new Date(activity.date).getTime()))
    .sort((left, right) => Date.parse(right.date) - Date.parse(left.date))
    .slice(0, 4);
}

function isMemberRole(role: string | null): boolean {
  return role?.toLowerCase() === "member" || role?.toLowerCase() === "student";
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatActivityDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value));
}

export default Dashboard;
