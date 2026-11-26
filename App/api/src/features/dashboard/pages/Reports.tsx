import React, { useEffect, useState } from "react";
import { getBooks } from "../../../services/bookService";
import { getCirculationRecords, type CirculationRecord } from "../../../services/circulationService";
import { getUsers } from "../../../services/userService";

const Reports: React.FC = () => {
  const [bookCount, setBookCount] = useState<number | null>(null);
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const [circulationRecords, setCirculationRecords] = useState<CirculationRecord[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    Promise.all([getBooks(), getUsers(), getCirculationRecords()])
      .then(([books, members, circulation]) => {
        if (current) {
          setBookCount(books.data.length);
          setMemberCount(members.data.length);
          setCirculationRecords(circulation.data);
        }
      })
      .catch(() => { if (current) setError("Could not load report data. Check that the API is running."); });
    return () => { current = false; };
  }, []);

  const activeCheckouts = circulationRecords.filter(record => !record.returnedAt);
  const overdueCheckouts = activeCheckouts.filter(record => new Date(record.dueAt) < new Date());

  return (
    <div className="container-fluid">
      <h4 className="mb-3">Reports</h4>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <p className="text-muted">Live totals from the book, member, and circulation records in the database.</p>
      <div className="row g-3">
        <div className="col-md-6 col-xl-3"><div className="card shadow-sm"><div className="card-body"><h6 className="text-muted">Books</h6><div className="display-6">{bookCount ?? "—"}</div></div></div></div>
        <div className="col-md-6 col-xl-3"><div className="card shadow-sm"><div className="card-body"><h6 className="text-muted">Members</h6><div className="display-6">{memberCount ?? "—"}</div></div></div></div>
        <div className="col-md-6 col-xl-3"><div className="card shadow-sm"><div className="card-body"><h6 className="text-muted">Books Checked Out</h6><div className="display-6">{circulationRecords.length ? activeCheckouts.length : error ? "—" : 0}</div></div></div></div>
        <div className="col-md-6 col-xl-3"><div className="card shadow-sm"><div className="card-body"><h6 className="text-muted">Overdue</h6><div className="display-6">{circulationRecords.length ? overdueCheckouts.length : error ? "—" : 0}</div></div></div></div>
      </div>
    </div>
  );
};

export default Reports;
