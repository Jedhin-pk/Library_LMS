import React, { useEffect, useState } from "react";
import { getBooks, type Book } from "../../../services/bookService";
import { checkoutBook, getCirculationRecords, returnBook, undoReturnBook, type CirculationRecord } from "../../../services/circulationService";
import { getUsers, type User } from "../../../services/userService";
import { formatDateDDMMYYYY } from "../../../services/dateFormat";
import { getCurrentRole } from "../../../services/authService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

function localDateValue(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

const Circulation: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [records, setRecords] = useState<CirculationRecord[]>([]);
  const [bookId, setBookId] = useState("");
  const [userId, setUserId] = useState("");
  const [dueAt, setDueAt] = useState(() => {
    const due = new Date();
    due.setDate(due.getDate() + 14);
    return localDateValue(due);
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadData = async () => {
    setError("");
    setLoading(true);
    try {
      const [bookResponse, memberResponse, recordResponse] = await Promise.all([
        getBooks(),
        getUsers(),
        getCirculationRecords(),
      ]);
      setBooks(bookResponse.data.filter(book => book.active !== 0 && book.active !== -1));
      setMembers(memberResponse.data.filter(member => member.active !== 0 && member.active !== -1));
      setRecords(recordResponse.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not load circulation data. Check that the API is running."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => { await loadData(); };
    void load();
  }, []);

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await checkoutBook(Number(bookId), Number(userId), dueAt ? new Date(`${dueAt}T23:59:59`).toISOString() : undefined);
      setBookId("");
      setUserId("");
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not check out the book."));
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (recordId: number) => {
    setError("");
    setSaving(true);
    try {
      await returnBook(recordId);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not return the book."));
    } finally {
      setSaving(false);
    }
  };

  const handleUndoReturn = async (recordId: number) => {
    setError("");
    setSaving(true);
    try {
      await undoReturnBook(recordId);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not revert the book return."));
    } finally {
      setSaving(false);
    }
  };

  const filteredRecords = records.filter(record => {
    const memberName = [record.firstName, record.lastName].filter(Boolean).join(" ");
    const matchesSearch = [
      record.bookTitle, memberName, record.username, record.bookId, record.userId,
    ].some(value => String(value ?? "").toLowerCase().includes(search.trim().toLowerCase()));
    const overdue = !record.returnedAt && new Date(record.dueAt) < new Date();
    const status = record.returnedAt ? "returned" : overdue ? "overdue" : "checked-out";
    return matchesSearch && (statusFilter === "all" || statusFilter === status);
  });

  const columns: TableColumn<CirculationRecord>[] = [
    { key: "bookTitle", title: "Book", value: record => record.bookTitle, render: record => record.bookTitle || `Book #${record.bookId}` },
    { key: "member", title: "Member", value: record => [record.firstName, record.lastName].filter(Boolean).join(" ") || record.username, render: record => [record.firstName, record.lastName].filter(Boolean).join(" ") || record.username || `Member #${record.userId}` },
    { key: "checkedOutAt", title: "Checked Out", value: record => Date.parse(record.checkedOutAt), render: record => formatDateDDMMYYYY(record.checkedOutAt) },
    { key: "dueAt", title: "Due", value: record => Date.parse(record.dueAt), render: record => formatDateDDMMYYYY(record.dueAt) },
    { key: "returnedAt", title: "Returned", value: record => record.returnedAt ? Date.parse(record.returnedAt) : null, render: record => formatDateDDMMYYYY(record.returnedAt) },
    { key: "status", title: "Status", value: record => record.returnedAt ? "Returned" : new Date(record.dueAt) < new Date() ? "Overdue" : "Checked out", render: record => {
      const overdue = !record.returnedAt && new Date(record.dueAt) < new Date();
      const status = record.returnedAt ? "Returned" : overdue ? "Overdue" : "Checked out";
      return <span className={`badge ${record.returnedAt ? "bg-secondary" : overdue ? "bg-danger" : "bg-primary"}`}>{status}</span>;
    } },
    { key: "actions", title: "Action", sortable: false, render: record => record.returnedAt
      ? getCurrentRole()?.toLowerCase() === "superadmin" && <button className="btn btn-sm btn-outline-warning" onClick={() => void handleUndoReturn(record.circulationRecordId)} disabled={saving}>Revert return</button>
      : <button className="btn btn-sm btn-outline-success" onClick={() => void handleReturn(record.circulationRecordId)} disabled={saving}>Return</button> },
  ];

  return (
    <div className="container-fluid">
      <h4 className="mb-3">Circulation</h4>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-header"><h5 className="mb-0">Check out a book</h5></div>
        <div className="card-body">
          <form className="row g-3 align-items-end" onSubmit={handleCheckout}>
            <div className="col-md-4">
              <label className="form-label" htmlFor="circulationBook">Book</label>
              <select id="circulationBook" className="form-select" required value={bookId} onChange={event => setBookId(event.target.value)} disabled={loading || saving}>
                <option value="">Select an available book</option>
                {books.filter(book => (book.copiesAvailable ?? 0) > 0).map(book => (
                  <option key={book.bookId} value={book.bookId}>{book.title} ({book.copiesAvailable} available)</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="circulationMember">Member</label>
              <select id="circulationMember" className="form-select" required value={userId} onChange={event => setUserId(event.target.value)} disabled={loading || saving}>
                <option value="">Select a member</option>
                {members.map(member => <option key={member.userId} value={member.userId}>{[member.firstName, member.lastName].filter(Boolean).join(" ") || `Member #${member.userId}`}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label" htmlFor="circulationDueAt">Due date</label>
              <input id="circulationDueAt" type="date" className="form-control" required min={localDateValue(new Date())} value={dueAt} onChange={event => setDueAt(event.target.value)} disabled={saving} />
            </div>
            <div className="col-md-1 d-grid">
              <button type="submit" className="btn btn-primary" disabled={loading || saving || books.every(book => (book.copiesAvailable ?? 0) <= 0) || members.length === 0}>Checkout</button>
            </div>
            {!loading && books.length === 0 && <div className="col-12"><div className="text-muted">No active books found.</div></div>}
            {!loading && books.length > 0 && books.every(book => (book.copiesAvailable ?? 0) <= 0) && <div className="col-12"><div className="text-muted">No copies are currently available.</div></div>}
            {!loading && members.length === 0 && <div className="col-12"><div className="text-muted">No active members found.</div></div>}
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header"><h5 className="mb-0">Checkout history</h5></div>
        <div className="card-header bg-white">
          <div className="row g-2">
            <div className="col"><input className="form-control" type="search" aria-label="Filter circulation records" placeholder="Filter by book or member..." value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div className="col-md-3"><select className="form-select" aria-label="Filter circulation by status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="checked-out">Checked out</option><option value="overdue">Overdue</option><option value="returned">Returned</option></select></div>
          </div>
        </div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredRecords} columns={columns} rowKey={record => record.circulationRecordId} initialSort="dueAt" initialDirection="desc" resetKey={`${search}|${statusFilter}`} loading={loading} loadingMessage="Loading circulation records..." emptyMessage="No matching circulation records found." />
        </div>
      </div>
    </div>
  );
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: string; detail?: string } } }).response;
    return response?.data?.error ?? response?.data?.detail ?? fallback;
  }
  return fallback;
}

export default Circulation;
