import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUser } from "../../../services/userService";
import UserForm, { type UserFormData } from "../components/UserForm";

const AddUser: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<UserFormData>({
    userId: 0,
    tenantId: "",
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    role: "",
    active: 1,
  });
  const [error, setError] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      await createUser({
        tenantId: form.tenantId === "" ? null : Number(form.tenantId),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role.trim(),
        active: form.active,
      });
      navigate("/dashboard/users");
    } catch (requestError) {
      setError(axiosErrorMessage(requestError, "Could not save the user."));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm(current => ({
      ...current,
      [name]: name === "active" ? Number(value) : name === "tenantId" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  return (
    <div className="container">
      <div className="card shadow-sm">
        <div className="card-header"><h5>Add User</h5></div>
        <div className="card-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <UserForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitText="Save" disabled={saving} />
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

export default AddUser;