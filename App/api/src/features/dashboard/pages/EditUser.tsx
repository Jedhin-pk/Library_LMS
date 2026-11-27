import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getUser, updateUser, type User } from "../../../services/userService";
import UserForm, { type UserFormData } from "../components/UserForm";
import { formatDateDDMMYYYY } from "../../../services/dateFormat";

const emptyForm: UserFormData = {
  userId: 0,
  firstName: "",
  lastName: "",
  gender: "",
  age: "",
  phoneNumber: "",
  email: "",
  password: "",
  role: "Member",
  permissions: [],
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
          firstName: loaded.firstName ?? "",
          lastName: loaded.lastName ?? "",
          gender: loaded.gender ?? "",
          age: loaded.age ?? "",
          phoneNumber: loaded.phoneNumber ?? "",
          email: loaded.email ?? "",
          password: "",
          role: loaded.role ?? "Member",
          permissions: loaded.permissions ?? [],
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
    if (name === "permissions" && event.target instanceof HTMLInputElement) {
      const checked = event.target.checked;
      setForm(current => ({
        ...current,
        permissions: checked
          ? [...current.permissions, value]
          : current.permissions.filter(permission => permission !== value),
      }));
      return;
    }
    if (name === "role") {
      setForm(current => ({
        ...current,
        role: value,
        ...(value === "Admin" ? {} : { email: "", password: "", permissions: [] }),
      }));
      return;
    }
    setForm(current => ({
      ...current,
      [name]: name === "active" ? Number(value) : name === "age" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      await updateUser(Number(id), {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        gender: form.gender,
        age: form.age === "" ? null : Number(form.age),
        phoneNumber: form.phoneNumber.trim(),
        ...(form.role === "Admin" ? { email: form.email.trim(), ...(form.password ? { password: form.password } : {}) } : {}),
        role: form.role,
        permissions: form.role === "Admin" ? form.permissions : [],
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
              <dt className="col-sm-3">Created Date</dt><dd className="col-sm-9">{formatDateDDMMYYYY(user.createdDate)}</dd>
              <dt className="col-sm-3">Updated By ID</dt><dd className="col-sm-9">{user.updatedById ?? "-"}</dd>
              <dt className="col-sm-3">Updated Date</dt><dd className="col-sm-9">{formatDateDDMMYYYY(user.updatedDate)}</dd>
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