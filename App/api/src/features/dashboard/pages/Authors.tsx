import React, { useEffect, useMemo, useState } from "react";
import { createAuthor, deleteAuthor, getAuthors, updateAuthor, type Author, type AuthorWrite } from "../../../services/catalogService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

const emptyAuthor: AuthorWrite = { firstName: "", lastName: "", biography: "", tenantId: null, active: 1 };

const Authors: React.FC = () => {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [form, setForm] = useState<AuthorWrite>(emptyAuthor);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadAuthors = async () => {
    setError("");
    try {
      const response = await getAuthors();
      setAuthors(response.data);
    } catch {
      setError("Could not load authors. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => { await loadAuthors(); };
    void load();
  }, []);

  const filteredAuthors = useMemo(() => {
    const term = search.trim().toLowerCase();
    return authors.filter(author =>
      [author.authorId, author.firstName, author.lastName, author.biography, author.tenantId, author.active]
        .some(value => String(value ?? "").toLowerCase().includes(term))
    );
  }, [authors, search]);

  const columns: TableColumn<Author>[] = [
    { key: "authorId", title: "ID", value: author => author.authorId, render: author => author.authorId },
    { key: "firstName", title: "First Name", value: author => author.firstName, render: author => author.firstName || "-" },
    { key: "lastName", title: "Last Name", value: author => author.lastName, render: author => author.lastName || "-" },
    { key: "biography", title: "Biography", value: author => author.biography, render: author => author.biography || "-" },
    { key: "tenantId", title: "Tenant ID", value: author => author.tenantId, render: author => author.tenantId ?? "-" },
    { key: "status", title: "Status", value: author => author.active === 0 ? 0 : 1, render: author => <span className={`badge ${author.active === 0 ? "bg-secondary" : "bg-success"}`}>{author.active === 0 ? "Inactive" : "Active"}</span> },
    { key: "actions", title: "Actions", sortable: false, render: author => <div className="text-nowrap"><button className="btn btn-sm btn-outline-primary me-2" onClick={() => startEdit(author)}>Edit</button><button className="btn btn-sm btn-outline-danger" onClick={() => void handleDelete(author.authorId)}>Delete</button></div> },
  ];

  const startEdit = (author: Author) => {
    setEditingId(author.authorId);
    setForm({
      firstName: author.firstName ?? "",
      lastName: author.lastName ?? "",
      biography: author.biography ?? "",
      tenantId: author.tenantId,
      active: author.active ?? 1,
    });
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyAuthor);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId === -1) await createAuthor(form);
      else if (editingId !== null) await updateAuthor(editingId, form);
      cancelEdit();
      await loadAuthors();
    } catch {
      setError(`Could not ${editingId === -1 ? "create" : "update"} author. Please check the entered details and try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this author?")) return;
    setError("");
    try {
      await deleteAuthor(id);
      await loadAuthors();
    } catch {
      setError("Could not delete the author. Please try again.");
    }
  };

  return (
    <div className="container-fluid">
      <div className="page-heading">
        <div><h2>Authors</h2><p>Manage the authors in your library catalog.</p></div>
        {editingId === null && <button className="btn btn-primary" onClick={() => { setForm(emptyAuthor); setError(""); setEditingId(-1); }}>+ Add Author</button>}
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {editingId !== null && (
        <form className="card card-body mb-4" onSubmit={handleSubmit}>
          <h5 className="mb-3">{editingId === -1 ? "Add author" : "Edit author"}</h5>
          <div className="row g-3">
            <div className="col-md-3"><label className="form-label" htmlFor="authorFirstName">First name</label><input id="authorFirstName" className="form-control" maxLength={50} required value={form.firstName ?? ""} onChange={event => setForm({ ...form, firstName: event.target.value })} /></div>
            <div className="col-md-3"><label className="form-label" htmlFor="authorLastName">Last name</label><input id="authorLastName" className="form-control" maxLength={50} required value={form.lastName ?? ""} onChange={event => setForm({ ...form, lastName: event.target.value })} /></div>
            <div className="col-md-6"><label className="form-label" htmlFor="authorBiography">Biography</label><textarea id="authorBiography" className="form-control" maxLength={1000} rows={2} value={form.biography ?? ""} onChange={event => setForm({ ...form, biography: event.target.value })} /></div>
            <div className="col-md-3"><label className="form-label" htmlFor="authorTenant">Tenant ID (optional)</label><input id="authorTenant" type="number" className="form-control" value={form.tenantId ?? ""} onChange={event => setForm({ ...form, tenantId: event.target.value ? Number(event.target.value) : null })} /></div>
            {editingId !== -1 && <div className="col-md-3"><label className="form-label" htmlFor="authorActive">Status</label><select id="authorActive" className="form-select" value={form.active ?? 1} onChange={event => setForm({ ...form, active: Number(event.target.value) })}><option value={1}>Active</option><option value={0}>Inactive</option></select></div>}
          </div>
          <div className="d-flex gap-2 mt-3"><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save author"}</button><button type="button" className="btn btn-outline-secondary" onClick={cancelEdit} disabled={saving}>Cancel</button></div>
        </form>
      )}
      <div className="card">
        <div className="card-header bg-white p-3"><input className="form-control" type="search" aria-label="Filter authors" placeholder="Filter by name, biography, or ID..." value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredAuthors} columns={columns} rowKey={author => author.authorId} initialSort="firstName" resetKey={search} loading={loading} loadingMessage="Loading authors..." emptyMessage="No matching authors found." />
        </div>
      </div>
    </div>
  );
};

export default Authors;
