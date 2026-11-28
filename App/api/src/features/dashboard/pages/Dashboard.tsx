import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, type Book } from "../../../services/bookService";
import { getCirculationRecords, type CirculationRecord } from "../../../services/circulationService";
import { getCurrentRole, hasPagePermission } from "../../../services/authService";
import { getUsers, type User } from "../../../services/userService";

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

  const recentActivities = useMemo(
    () => buildRecentActivities(records, members),
    [records, members],
  );

  const displayName = role === "SuperAdmin" ? "Super Admin" : role || "Admin";

  return (
    <div className="container-fluid dashboard-overview">
      <div className="dashboard-heading">
        <div className="dashboard-welcome-copy">
          <span className="dashboard-welcome-eyebrow">LIBRARY MANAGEMENT</span>
          <h2>Welcome back, {displayName}!</h2>
          <p>Here’s your library at a glance. Have a productive day.</p>
        </div>
        <button
          type="button"
          className="dashboard-refresh"
          onClick={() => setRetry(value => value + 1)}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh overview"}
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

function formatActivityDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value));
}

export default Dashboard;
