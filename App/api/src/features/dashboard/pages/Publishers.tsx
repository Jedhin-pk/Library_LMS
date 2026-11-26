import React, { useEffect, useState } from "react";
import { getPublishers, type Publisher } from "../../../services/catalogService";

const Publishers: React.FC = () => {
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    getPublishers()
      .then(response => { if (current) setPublishers(response.data); })
      .catch(() => { if (current) setError("Could not load publishers from the database. Check that the API is running."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  return (
    <div className="container-fluid">
      <h4 className="mb-3">Publishers</h4>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="card shadow-sm"><div className="card-body p-0">
        <table className="table table-hover mb-0">
          <thead className="table-light"><tr><th>ID</th><th>Name</th><th>Address</th><th>Tenant ID</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5} className="text-center py-4">Loading publishers...</td></tr>
              : publishers.length === 0 ? <tr><td colSpan={5} className="text-center py-4">No publishers found.</td></tr>
                : publishers.map(publisher => <tr key={publisher.publisherId}><td>{publisher.publisherId}</td><td>{publisher.name || "-"}</td><td>{publisher.address || "-"}</td><td>{publisher.tenantId ?? "-"}</td><td>{publisher.active === -1 ? "Deleted" : publisher.active === 0 ? "Inactive" : "Active"}</td></tr>)}
          </tbody>
        </table>
      </div></div>
    </div>
  );
};

export default Publishers;
