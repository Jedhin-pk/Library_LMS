import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getUser, updateUser, type User } from "../../../services/userService";
import UserForm, { type UserFormData } from "../components/UserForm";

const emptyForm: UserFormData = {
  userId: 0,
  tenantId: "",
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  password: "",
  role: "",
  active: 1,
};

const EditUser: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<UserFormData>(emptyForm);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const loadUser = async () => {
      const userId = Number(id);
      if (!Number.isInteger(userId) || userId <= 0) {
        setError("Invalid user ID.");
        setLoading(false);
        return;
      }

      try {
        const response = await getUser(userId);
        if (!isCurrent) return;
        const loaded = response.data;
        setUser(loaded);
        setForm({
          userId: loaded.userId,
          tenantId: loaded.tenantId ?? "",
          firstName: loaded.firstName ?? "",
          lastName: loaded.lastName ?? "",
          username: loaded.username,
          email: loaded.email,
          password: "",
          role: loaded.role ?? "",
          active: loaded.active ?? 1,
        });
      } catch {
        if (isCurrent) setError("Could not load this user. Check the API connection and try again.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    void loadUser();
    return () => { isCurrent = false; };
  }, [id]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm(current => ({
      ...current,
      [name]: name === "active" ? Number(value) : name === "tenantId" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      await updateUser(Number(id), {
        tenantId: form.tenantId === "" ? null : Number(form.tenantId),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        ...(form.password ? { password: form.password } : {}),
        role: form.role.trim(),
        active: form.active,
      });
      navigate("/dashboard/users");
    } catch (requestError) {
      setError(axiosErrorMessage(requestError, "Could not update the user."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <div className="card shadow-sm">
        <div className="card-header"><h5>Edit User</h5></div>
        <div className="card-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {loading ? <p>Loading user...</p> : user && <>
            <UserForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitText="Save" isEditing disabled={saving} />
            <hr />
            <h6>Database metadata</h6>
            <dl className="row mb-0">
              <dt className="col-sm-3">Created By ID</dt><dd className="col-sm-9">{user.createdById ?? "-"}</dd>
              <dt className="col-sm-3">Created Date</dt><dd className="col-sm-9">{user.createdDate ? new Date(user.createdDate).toLocaleString() : "-"}</dd>
              <dt className="col-sm-3">Updated By ID</dt><dd className="col-sm-9">{user.updatedById ?? "-"}</dd>
              <dt className="col-sm-3">Updated Date</dt><dd className="col-sm-9">{user.updatedDate ? new Date(user.updatedDate).toLocaleString() : "-"}</dd>
            </dl>
          </>}
        </div>
      </div>
    </div>
  );
};

function axiosErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { error?: string; detail?: string } } }).response;
    return response?.data?.error ?? response?.data?.detail ?? fallback;
  }
  return fallback;
}

export default EditUser;