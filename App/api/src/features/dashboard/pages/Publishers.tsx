import React, { useEffect, useMemo, useState } from "react";
import { createPublisher, deletePublisher, getPublishers, updatePublisher, type Publisher, type PublisherWrite } from "../../../services/catalogService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

const emptyPublisher: PublisherWrite = { name: "", address: "", tenantId: null, active: 1 };

const Publishers: React.FC = () => {
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [form, setForm] = useState<PublisherWrite>(emptyPublisher);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPublishers = async () => {
    setError("");
    try {
      const response = await getPublishers();
      setPublishers(response.data);
    } catch {
      setError("Could not load publishers. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => { await loadPublishers(); };
    void load();
  }, []);

  const filteredPublishers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return publishers.filter(publisher =>
      [publisher.publisherId, publisher.name, publisher.address, publisher.tenantId, publisher.active]
        .some(value => String(value ?? "").toLowerCase().includes(term))
    );
  }, [publishers, search]);

  const columns: TableColumn<Publisher>[] = [
    { key: "publisherId", title: "ID", value: publisher => publisher.publisherId, render: publisher => publisher.publisherId },
    { key: "name", title: "Name", value: publisher => publisher.name, render: publisher => publisher.name || "-" },
    { key: "address", title: "Address", value: publisher => publisher.address, render: publisher => publisher.address || "-" },
    { key: "tenantId", title: "Tenant ID", value: publisher => publisher.tenantId, render: publisher => publisher.tenantId ?? "-" },
    { key: "status", title: "Status", value: publisher => publisher.active === 0 ? 0 : 1, render: publisher => <span className={`badge ${publisher.active === 0 ? "bg-secondary" : "bg-success"}`}>{publisher.active === 0 ? "Inactive" : "Active"}</span> },
    { key: "actions", title: "Actions", sortable: false, render: publisher => <div className="text-nowrap"><button className="btn btn-sm btn-outline-primary me-2" onClick={() => startEdit(publisher)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => void handleDelete(publisher.publisherId)}>Delete</button></div> },
  ];

  const startEdit = (publisher: Publisher) => {
    setEditingId(publisher.publisherId);
    setForm({
      name: publisher.name ?? "",
      address: publisher.address ?? "",
      tenantId: publisher.tenantId,
      active: publisher.active ?? 1,
    });
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyPublisher);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId === -1) await createPublisher(form);
      else if (editingId !== null) await updatePublisher(editingId, form);
      cancelEdit();
      await loadPublishers();
    } catch {
      setError(`Could not ${editingId === -1 ? "create" : "update"} publisher. Please check the entered details and try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this publisher?")) return;
    setError("");
    try {
      await deletePublisher(id);
      await loadPublishers();
    } catch {
      setError("Could not delete the publisher. Please try again.");
    }
  };

  return (
    <div className="container-fluid">
      <div className="page-heading">
        <div><h2>Publishers</h2><p>Manage the publishers in your library catalog.</p></div>
        {editingId === null && <button className="btn btn-primary" onClick={() => { setForm(emptyPublisher); setError(""); setEditingId(-1); }}>+ Add Publisher</button>}
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {editingId !== null && (
        <form className="card card-body mb-4" onSubmit={handleSubmit}>
          <h5 className="mb-3">{editingId === -1 ? "Add publisher" : "Edit publisher"}</h5>
          <div className="row g-3">
            <div className="col-md-4"><label className="form-label" htmlFor="publisherName">Name</label><input id="publisherName" className="form-control" maxLength={100} required value={form.name ?? ""} onChange={event => setForm({ ...form, name: event.target.value })} /></div>
            <div className="col-md-5"><label className="form-label" htmlFor="publisherAddress">Address</label><input id="publisherAddress" className="form-control" maxLength={200} value={form.address ?? ""} onChange={event => setForm({ ...form, address: event.target.value })} /></div>
            <div className="col-md-3"><label className="form-label" htmlFor="publisherTenant">Tenant ID (optional)</label><input id="publisherTenant" type="number" className="form-control" value={form.tenantId ?? ""} onChange={event => setForm({ ...form, tenantId: event.target.value ? Number(event.target.value) : null })} /></div>
            {editingId !== -1 && <div className="col-md-3"><label className="form-label" htmlFor="publisherActive">Status</label><select id="publisherActive" className="form-select" value={form.active ?? 1} onChange={event => setForm({ ...form, active: Number(event.target.value) })}><option value={1}>Active</option><option value={0}>Inactive</option></select></div>}
          </div>
          <div className="d-flex gap-2 mt-3"><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save publisher"}</button><button type="button" className="btn btn-outline-secondary" onClick={cancelEdit} disabled={saving}>Cancel</button></div>
        </form>
      )}
      <div className="card">
        <div className="card-header bg-white p-3"><input className="form-control" type="search" aria-label="Filter publishers" placeholder="Filter by name, address, or ID..." value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredPublishers} columns={columns} rowKey={publisher => publisher.publisherId} initialSort="name" resetKey={search} loading={loading} loadingMessage="Loading publishers..." emptyMessage="No matching publishers found." />
        </div>
      </div>
    </div>
  );
};

export default Publishers;
