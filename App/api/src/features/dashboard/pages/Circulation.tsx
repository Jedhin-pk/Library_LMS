import React, { useEffect, useState } from "react";
import { getBooks, type Book } from "../../../services/bookService";
import { checkoutBook, getCirculationRecords, returnBook, undoReturnBook, updateCirculationRecord, type CirculationRecord } from "../../../services/circulationService";
import { getUsers, type User } from "../../../services/userService";
import { formatDateDDMMYYYY } from "../../../services/dateFormat";
import { getCurrentRole } from "../../../services/authService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

function localDateValue(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

type CirculationEditForm = {
  bookId: string;
  userId: string;
  checkedOutAt: string;
  dueAt: string;
  returnedAt: string;
};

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
  const [editingRecord, setEditingRecord] = useState<CirculationRecord | null>(null);
  const [editRow, setEditRow] = useState<CirculationEditForm>({ bookId: "", userId: "", checkedOutAt: "", dueAt: "", returnedAt: "" });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const isSuperAdmin = getCurrentRole()?.replace(/[\s_-]/g, "").toLowerCase() === "superadmin";

  const loadData = async () => {
    setError("");
    setLoading(true);
    try {
      const [bookResponse, memberResponse, recordResponse] = await Promise.all([
        getBooks(),
        getUsers(),
        getCirculationRecords(),
      ]);
      setBooks(bookResponse.data);
      setMembers(memberResponse.data.filter(member => member.role?.toLowerCase() === "member"));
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

  const startEditingRecord = (record: CirculationRecord) => {
    setEditingRecord(record);
    setEditRow({
      bookId: String(record.bookId),
      userId: String(record.userId),
      checkedOutAt: toLocalDateTimeInput(record.checkedOutAt),
      dueAt: toLocalDateTimeInput(record.dueAt),
      returnedAt: record.returnedAt ? toLocalDateTimeInput(record.returnedAt) : "",
    });
    setEditError("");
  };

  const handleUpdateRecord = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingRecord) return;
    setEditError("");
    setSavingEdit(true);
    try {
      const response = await updateCirculationRecord(editingRecord.circulationRecordId, {
        bookId: Number(editRow.bookId),
        userId: Number(editRow.userId),
        checkedOutAt: new Date(editRow.checkedOutAt).toISOString(),
        dueAt: new Date(editRow.dueAt).toISOString(),
        returnedAt: editRow.returnedAt ? new Date(editRow.returnedAt).toISOString() : null,
      });
      setRecords(current => current.map(record =>
        record.circulationRecordId === response.data.circulationRecordId ? response.data : record));
      setEditingRecord(null);
      await loadData();
    } catch (requestError) {
      setEditError(getErrorMessage(requestError, "Could not update this circulation record."));
    } finally {
      setSavingEdit(false);
    }
  };

  const activeBooks = books.filter(book => book.active !== 0 && book.active !== -1);
  const activeMembers = members.filter(member => member.active !== 0 && member.active !== -1);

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
    { key: "actions", title: "Action", sortable: false, render: record => (
      <div className="d-flex flex-wrap align-items-center gap-2">
        {record.returnedAt
          ? isSuperAdmin && <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => void handleUndoReturn(record.circulationRecordId)} disabled={saving || savingEdit}>Revert return</button>
          : <button type="button" className="btn btn-sm btn-outline-success" onClick={() => void handleReturn(record.circulationRecordId)} disabled={saving || savingEdit}>Return</button>}
        {isSuperAdmin && <button type="button" className="btn btn-sm btn-primary" onClick={() => startEditingRecord(record)} disabled={saving || savingEdit}>Edit</button>}
      </div>
    ) },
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
                {activeBooks.filter(book => (book.copiesAvailable ?? 0) > 0).map(book => (
                  <option key={book.bookId} value={book.bookId}>{book.title} ({book.copiesAvailable} available)</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="circulationMember">Member</label>
              <select id="circulationMember" className="form-select" required value={userId} onChange={event => setUserId(event.target.value)} disabled={loading || saving}>
                <option value="">Select a member</option>
                {activeMembers.map(member => <option key={member.userId} value={member.userId}>{[member.firstName, member.lastName].filter(Boolean).join(" ") || `Member #${member.userId}`}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label" htmlFor="circulationDueAt">Due date</label>
              <input id="circulationDueAt" type="date" className="form-control" required min={localDateValue(new Date())} value={dueAt} onChange={event => setDueAt(event.target.value)} disabled={saving} />
            </div>
            <div className="col-md-1 d-grid">
              <button type="submit" className="btn btn-primary" disabled={loading || saving || activeBooks.every(book => (book.copiesAvailable ?? 0) <= 0) || activeMembers.length === 0}>Checkout</button>
            </div>
            {!loading && activeBooks.length === 0 && <div className="col-12"><div className="text-muted">No active books found.</div></div>}
            {!loading && activeBooks.length > 0 && activeBooks.every(book => (book.copiesAvailable ?? 0) <= 0) && <div className="col-12"><div className="text-muted">No copies are currently available.</div></div>}
            {!loading && activeMembers.length === 0 && <div className="col-12"><div className="text-muted">No active members found.</div></div>}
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
      {editingRecord && (
        <div className="history-edit-overlay" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget && !savingEdit) setEditingRecord(null);
        }}>
          <section className="history-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-history-edit-title">
            <form onSubmit={event => void handleUpdateRecord(event)}>
              <div className="history-edit-heading">
                <div>
                  <h3 id="checkout-history-edit-title">Edit checkout history</h3>
                  <p>{editingRecord.bookTitle || `Book #${editingRecord.bookId}`} · {[editingRecord.firstName, editingRecord.lastName].filter(Boolean).join(" ") || editingRecord.username || `Member #${editingRecord.userId}`}</p>
                </div>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setEditingRecord(null)} disabled={savingEdit} />
              </div>
              <div className="history-edit-fields">
                <div>
                  <label className="form-label" htmlFor="circulationEditBook">Book</label>
                  <select id="circulationEditBook" className="form-select" required value={editRow.bookId} onChange={event => setEditRow(current => ({ ...current, bookId: event.target.value }))} disabled={savingEdit}>
                    <option value="">Select a book</option>
                    {books.filter(book => (book.active !== 0 && book.active !== -1) || book.bookId === editingRecord.bookId).map(book => (
                      <option key={book.bookId} value={book.bookId}>{book.title} (#{book.bookId})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="circulationEditMember">Member</label>
                  <select id="circulationEditMember" className="form-select" required value={editRow.userId} onChange={event => setEditRow(current => ({ ...current, userId: event.target.value }))} disabled={savingEdit}>
                    <option value="">Select a member</option>
                    {members.filter(member => (member.active !== 0 && member.active !== -1) || member.userId === editingRecord.userId).map(member => (
                      <option key={member.userId} value={member.userId}>{[member.firstName, member.lastName].filter(Boolean).join(" ") || member.username || `Member #${member.userId}`}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="circulationEditCheckedOutAt">Issue date</label>
                  <input id="circulationEditCheckedOutAt" type="datetime-local" className="form-control" required value={editRow.checkedOutAt} onChange={event => setEditRow(current => ({ ...current, checkedOutAt: event.target.value }))} disabled={savingEdit} />
                </div>
                <div>
                  <label className="form-label" htmlFor="circulationEditDueAt">Due date</label>
                  <input id="circulationEditDueAt" type="datetime-local" className="form-control" required value={editRow.dueAt} onChange={event => setEditRow(current => ({ ...current, dueAt: event.target.value }))} disabled={savingEdit} />
                </div>
                <div>
                  <label className="form-label" htmlFor="circulationEditReturnedAt">Return date <span className="text-muted">(optional)</span></label>
                  <input id="circulationEditReturnedAt" type="datetime-local" className="form-control" value={editRow.returnedAt} onChange={event => setEditRow(current => ({ ...current, returnedAt: event.target.value }))} disabled={savingEdit} />
                </div>
              </div>
              {editError && <div className="alert alert-danger mt-3 mb-0" role="alert">{editError}</div>}
              <div className="history-edit-actions">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setEditingRecord(null)} disabled={savingEdit}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit || !editRow.bookId || !editRow.userId || !editRow.checkedOutAt || !editRow.dueAt}>
                  {savingEdit ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

function toLocalDateTimeInput(value: string): string {
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: string; detail?: string } } }).response;
    return response?.data?.error ?? response?.data?.detail ?? fallback;
  }
  return fallback;
}

export default Circulation;
