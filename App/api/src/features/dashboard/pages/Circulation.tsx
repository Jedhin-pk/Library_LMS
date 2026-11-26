import React, { useEffect, useState } from "react";
import { getBooks, type Book } from "../../../services/bookService";
import { checkoutBook, getCirculationRecords, returnBook, type CirculationRecord } from "../../../services/circulationService";
import { getUsers, type User } from "../../../services/userService";

const Circulation: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [records, setRecords] = useState<CirculationRecord[]>([]);
  const [bookId, setBookId] = useState("");
  const [userId, setUserId] = useState("");
  const [dueAt, setDueAt] = useState(() => {
    const due = new Date();
    due.setDate(due.getDate() + 14);
    due.setMinutes(due.getMinutes() - due.getTimezoneOffset());
    return due.toISOString().slice(0, 16);
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
    void loadData();
  }, []);

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await checkoutBook(Number(bookId), Number(userId), dueAt ? new Date(dueAt).toISOString() : undefined);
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
                {members.map(member => <option key={member.userId} value={member.userId}>{[member.firstName, member.lastName].filter(Boolean).join(" ") || member.username} ({member.username})</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label" htmlFor="circulationDueAt">Due date</label>
              <input id="circulationDueAt" type="datetime-local" className="form-control" required value={dueAt} onChange={event => setDueAt(event.target.value)} disabled={saving} />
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
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light"><tr><th>Book</th><th>Member</th><th>Checked Out</th><th>Due</th><th>Returned</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan={7} className="text-center py-4">Loading circulation records...</td></tr>
                  : records.length === 0 ? <tr><td colSpan={7} className="text-center py-4">No circulation records found.</td></tr>
                    : records.map(record => {
                      const overdue = !record.returnedAt && new Date(record.dueAt) < new Date();
                      const status = record.returnedAt ? "Returned" : overdue ? "Overdue" : "Checked out";
                      return <tr key={record.circulationRecordId}>
                        <td>{record.bookTitle || `Book #${record.bookId}`}</td>
                        <td>{[record.firstName, record.lastName].filter(Boolean).join(" ") || record.username || `Member #${record.userId}`}</td>
                        <td>{new Date(record.checkedOutAt).toLocaleString()}</td>
                        <td>{new Date(record.dueAt).toLocaleString()}</td>
                        <td>{record.returnedAt ? new Date(record.returnedAt).toLocaleString() : "-"}</td>
                        <td><span className={`badge ${record.returnedAt ? "bg-secondary" : overdue ? "bg-danger" : "bg-primary"}`}>{status}</span></td>
                        <td>{!record.returnedAt && <button className="btn btn-sm btn-outline-success" onClick={() => void handleReturn(record.circulationRecordId)} disabled={saving}>Return</button>}</td>
                      </tr>;
                    })}
              </tbody>
            </table>
          </div>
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
