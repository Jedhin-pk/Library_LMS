import React, { useEffect, useState } from "react";
import { getAuthors, type Author } from "../../../services/catalogService";

const Authors: React.FC = () => {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    getAuthors()
      .then(response => { if (current) setAuthors(response.data); })
      .catch(() => { if (current) setError("Could not load authors from the database. Check that the API is running."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  return (
    <div className="container-fluid">
      <h4 className="mb-3">Authors</h4>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="card shadow-sm"><div className="card-body p-0">
        <table className="table table-hover mb-0">
          <thead className="table-light"><tr><th>ID</th><th>First Name</th><th>Last Name</th><th>Biography</th><th>Tenant ID</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="text-center py-4">Loading authors...</td></tr>
              : authors.length === 0 ? <tr><td colSpan={6} className="text-center py-4">No authors found.</td></tr>
                : authors.map(author => <tr key={author.authorId}><td>{author.authorId}</td><td>{author.firstName || "-"}</td><td>{author.lastName || "-"}</td><td>{author.biography || "-"}</td><td>{author.tenantId ?? "-"}</td><td>{author.active === -1 ? "Deleted" : author.active === 0 ? "Inactive" : "Active"}</td></tr>)}
          </tbody>
        </table>
      </div></div>
    </div>
  );
};

export default Authors;
