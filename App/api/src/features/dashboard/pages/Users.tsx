import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteUser, getUsers, type User } from "../../../services/userService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadUsers = async () => {
    setError("");
    try {
      const response = await getUsers();
      setUsers(response.data);
    } catch {
      setError("Could not load users. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => { await loadUsers(); };
    void load();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter(user => {
      if (user.role?.toLowerCase() === "superadmin") return false;
      const matchesSearch = [user.firstName, user.lastName, user.email, user.username, user.role, user.userId]
        .some(value => String(value ?? "").toLowerCase().includes(term));
      const isActive = user.active !== 0 && user.active !== -1;
      return matchesSearch && (status === "all" || (status === "active" ? isActive : !isActive));
    });
  }, [users, search, status]);

  const columns: TableColumn<User>[] = [
    { key: "number", title: "#", value: user => user.userId, render: (_user, index) => index + 1 },
    { key: "firstName", title: "First Name", value: user => user.firstName, render: user => user.firstName || "-" },
    { key: "lastName", title: "Last Name", value: user => user.lastName, render: user => user.lastName || "-" },
    { key: "email", title: "Email", value: user => user.email, render: user => user.email || "-" },
    { key: "username", title: "User Name", value: user => user.username, render: user => user.username || "-" },
    { key: "role", title: "Role", value: user => user.role, render: user => user.role || "-" },
    { key: "gender", title: "Gender", value: user => user.gender, render: user => user.gender || "-" },
    { key: "age", title: "Age", value: user => user.age, render: user => user.age ?? "-" },
    { key: "phoneNumber", title: "Phone Number", value: user => user.phoneNumber, render: user => user.phoneNumber || "-" },
    {
      key: "status",
      title: "Status",
      value: user => user.active !== 0 && user.active !== -1 ? 1 : 0,
      render: user => {
        const active = user.active !== 0 && user.active !== -1;
        return <span className={`badge ${active ? "bg-success" : "bg-secondary"}`}>{active ? "Active" : "Inactive"}</span>;
      },
    },
    {
      key: "actions",
      title: "Actions",
      sortable: false,
      render: user => <div className="text-nowrap">
        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => navigate(`/dashboard/users/edit/${user.userId}`)}>Edit</button>
        <button className="btn btn-sm btn-outline-danger" onClick={() => void handleDelete(user.userId)}>Delete</button>
      </div>,
    },
  ];

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setError("");
    try {
      await deleteUser(id);
      await loadUsers();
    } catch {
      setError("Could not delete the user. Please try again.");
    }
  };

  return (
    <div className="container-fluid">
      <div className="page-heading">
        <div><h2>User List</h2><p>Manage library member accounts.</p></div>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard/users/add")}>+ Add User</button>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="card">
        <div className="card-header bg-white p-3">
          <div className="row g-2">
            <div className="col"><input className="form-control" type="search" aria-label="Filter users" placeholder="Filter by name, email, username, or role..." value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div className="col-md-3"><select className="form-select" aria-label="Filter users by status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
          </div>
        </div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredUsers} columns={columns} rowKey={user => user.userId} initialSort="firstName" resetKey={`${search}|${status}`} loading={loading} loadingMessage="Loading users..." emptyMessage="No matching users found." />
        </div>
      </div>
    </div>
  );
};

export default Users;
