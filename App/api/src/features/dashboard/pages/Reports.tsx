import React, { useEffect, useMemo, useState } from "react";
import { getCirculationRecords, type CirculationRecord } from "../../../services/circulationService";
import { getUsers } from "../../../services/userService";
import { formatDateDDMMYYYY } from "../../../services/dateFormat";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

type CirculationStatus = "Issued" | "Due Today" | "Overdue" | "Returned";

const Reports: React.FC = () => {
  const [records, setRecords] = useState<CirculationRecord[]>([]);
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let current = true;
    const loadReport = async () => {
      try {
        const [circulationResponse, membersResponse] = await Promise.all([
          getCirculationRecords(),
          getUsers(),
        ]);
        if (current) {
          setRecords(circulationResponse.data);
          setMemberCount(membersResponse.data.filter(user => user.role?.toLowerCase() === "member").length);
          setError("");
          setHasLoaded(true);
        }
      } catch {
        if (current) setError("Could not load report data. Check that the API is running, then retry.");
      } finally {
        if (current) setLoading(false);
      }
    };

    void loadReport();
    return () => { current = false; };
  }, [retry]);

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  const statusById = useMemo(() => {
    return new Map(records.map(record => [record.circulationRecordId, getStatus(record, now)]));
  }, [records, now]);

  const counts = useMemo(() => {
    const countStatus = (status: CirculationStatus) =>
      records.filter(record => statusById.get(record.circulationRecordId) === status).length;
    return {
      issued: countStatus("Issued"),
      dueToday: countStatus("Due Today"),
      overdue: countStatus("Overdue"),
      returned: countStatus("Returned"),
    };
  }, [records, statusById]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter(record => {
      const status = statusById.get(record.circulationRecordId);
      const member = getMemberName(record);
      const matchesSearch = [
        record.bookTitle, member, record.username, record.bookId, record.userId,
      ].some(value => String(value ?? "").toLowerCase().includes(term));
      return matchesSearch && (statusFilter === "all" || status?.toLowerCase().replace(" ", "-") === statusFilter);
    });
  }, [records, search, statusFilter, statusById]);

  const memberSummaries = useMemo(() => {
    const grouped = new Map<number, CirculationRecord[]>();
    for (const record of filteredRecords) {
      const memberRecords = grouped.get(record.userId) ?? [];
      memberRecords.push(record);
      grouped.set(record.userId, memberRecords);
    }

    return Array.from(grouped.entries()).map(([userId, memberRecords]) => {
      const pending = memberRecords.filter(record => statusById.get(record.circulationRecordId) !== "Returned");
      const overdue = pending.filter(record => statusById.get(record.circulationRecordId) === "Overdue");
      return {
        userId,
        name: getMemberName(memberRecords[0]),
        records: memberRecords,
        pendingCount: pending.length,
        overdueCount: overdue.length,
      };
    }).sort((left, right) => right.overdueCount - left.overdueCount || left.name.localeCompare(right.name));
  }, [filteredRecords, statusById]);

  const memberColumns: TableColumn<(typeof memberSummaries)[number]>[] = [
    { key: "name", title: "Member", value: member => member.name, render: member => <><strong>{member.name}</strong><div className="small text-muted">Member #{member.userId}</div></> },
    { key: "records", title: "Books Issued", value: member => member.records.length, render: member => member.records.length },
    { key: "pendingCount", title: "Pending Returns", value: member => member.pendingCount, render: member => member.pendingCount },
    { key: "overdueCount", title: "Overdue", value: member => member.overdueCount, render: member => <span className={`badge ${member.overdueCount > 0 ? "bg-danger" : "bg-secondary"}`}>{member.overdueCount}</span> },
    { key: "bookDetails", title: "Book Details", value: member => member.records.map(record => record.bookTitle || `Book #${record.bookId}`).join(", "), render: member => member.records.map(record => record.bookTitle || `Book #${record.bookId}`).join(", ") },
  ];

  const historyColumns: TableColumn<CirculationRecord>[] = [
    { key: "bookTitle", title: "Book", value: record => record.bookTitle, render: record => record.bookTitle || `Book #${record.bookId}` },
    { key: "member", title: "Issued To", value: record => getMemberName(record), render: record => <>{getMemberName(record)}<div className="small text-muted">Member #{record.userId}</div></> },
    { key: "checkedOutAt", title: "Issue Date", value: record => Date.parse(record.checkedOutAt), render: record => formatDateDDMMYYYY(record.checkedOutAt) },
    { key: "dueAt", title: "Due Date", value: record => Date.parse(record.dueAt), render: record => formatDateDDMMYYYY(record.dueAt) },
    { key: "returnedAt", title: "Return Date", value: record => record.returnedAt ? Date.parse(record.returnedAt) : null, render: record => formatDateDDMMYYYY(record.returnedAt) },
    { key: "status", title: "Status", value: record => statusById.get(record.circulationRecordId) ?? "Issued", render: record => {
      const status = statusById.get(record.circulationRecordId) ?? "Issued";
      return <span className={`badge ${statusBadgeClass(status)}`}>{status}</span>;
    } },
  ];

  const statValue = (value: number) => hasLoaded ? value : "—";

  return (
    <div className="container-fluid">
      <div className="page-heading">
        <div>
          <h2>Book Issue &amp; Return Report</h2>
          <p>Monitor current issues, due dates, overdue books, and return history.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={() => { setLoading(true); setRetry(value => value + 1); }}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh report"}
        </button>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="report-stat-grid mb-4">
        <ReportStat label="Members" value={hasLoaded ? memberCount ?? 0 : "—"} tone="slate" />
        <ReportStat label="Total Issues" value={statValue(records.length)} tone="blue" />
        <ReportStat label="Pending Returns" value={statValue(counts.issued + counts.dueToday + counts.overdue)} tone="amber" />
        <ReportStat label="Due Today" value={statValue(counts.dueToday)} tone="purple" />
        <ReportStat label="Overdue" value={statValue(counts.overdue)} tone="red" />
        <ReportStat label="Returned" value={statValue(counts.returned)} tone="green" />
      </div>

      <section className="card mb-4" aria-labelledby="member-summary-heading">
        <div className="card-header bg-white">
          <h5 id="member-summary-heading" className="mb-0">User-wise issue summary</h5>
          <p className="text-muted small mb-0 mt-1">Pending and overdue issues by member, based on the selected filters.</p>
        </div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={memberSummaries} columns={memberColumns} rowKey={member => member.userId} initialSort="name" resetKey={`${search}|${statusFilter}`} loading={loading && !hasLoaded} loadingMessage="Loading member issue summary..." emptyMessage="No matching issue records." />
        </div>
      </section>

      <section className="card" aria-labelledby="circulation-history-heading">
        <div className="card-header bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h5 id="circulation-history-heading" className="mb-0">Book issue &amp; return history</h5>
              <p className="text-muted small mb-0 mt-1">Live statuses are recalculated every minute using each due date.</p>
            </div>
            <span className="small text-muted">Updated {formatDateDDMMYYYY(now.toISOString())}</span>
          </div>
        </div>
        <div className="card-header bg-white border-top">
          <div className="row g-2">
            <div className="col">
              <input
                type="search"
                className="form-control"
                aria-label="Filter issue and return history"
                placeholder="Filter by book title or member..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select className="form-select" aria-label="Filter by circulation status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="issued">Issued</option>
                <option value="due-today">Due Today</option>
                <option value="overdue">Overdue</option>
                <option value="returned">Returned</option>
              </select>
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredRecords} columns={historyColumns} rowKey={record => record.circulationRecordId} initialSort="dueAt" initialDirection="desc" resetKey={`${search}|${statusFilter}`} loading={loading && !hasLoaded} loadingMessage="Loading circulation history..." emptyMessage="No matching circulation records." />
        </div>
      </section>
    </div>
  );
};

function getStatus(record: CirculationRecord, now: Date): CirculationStatus {
  if (record.returnedAt) return "Returned";

  const dueDate = new Date(record.dueAt);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dueDayStart = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate()).getTime();
  if (dueDayStart < todayStart) return "Overdue";
  if (dueDayStart === todayStart) return "Due Today";
  return "Issued";
}

function getMemberName(record: CirculationRecord): string {
  return [record.firstName, record.lastName].filter(Boolean).join(" ") || record.username || `Member #${record.userId}`;
}

function statusBadgeClass(status: CirculationStatus): string {
  switch (status) {
    case "Issued": return "bg-primary";
    case "Due Today": return "bg-warning text-dark";
    case "Overdue": return "bg-danger";
    case "Returned": return "bg-success";
  }
}

function ReportStat({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  return (
    <div className={`report-stat-card report-stat-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default Reports;
