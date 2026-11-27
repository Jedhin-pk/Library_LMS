import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUser } from "../../../services/userService";
import UserForm, { type UserFormData } from "../components/UserForm";

const AddUser: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<UserFormData>({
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
  });
  const [error, setError] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      await createUser({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        gender: form.gender,
        age: form.age === "" ? null : Number(form.age),
        phoneNumber: form.phoneNumber.trim(),
        ...(form.role === "Admin" ? { email: form.email.trim(), password: form.password } : {}),
        role: form.role,
        permissions: form.role === "Admin" ? form.permissions : [],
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