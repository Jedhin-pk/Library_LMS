import React from "react";
import { useNavigate } from "react-router-dom";

export type UserFormData = {
  userId: number;
  tenantId: number | "";
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  role: string;
  active: number;
};

type PropsUser = {
  form: UserFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: () => void;
  submitText: string;
  isEditing?: boolean;
  disabled?: boolean;
};

const UserForm: React.FC<PropsUser> = ({ form, onChange, onSubmit, submitText, isEditing = false, disabled = false }) => {
  const navigate = useNavigate();

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      {isEditing && <div className="mb-3"><label className="form-label" htmlFor="userId">User ID</label><input id="userId" className="form-control" value={form.userId} readOnly /></div>}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="firstName">First Name</label>
          <input id="firstName" type="text" name="firstName" className="form-control" maxLength={50} value={form.firstName} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="lastName">Last Name</label>
          <input id="lastName" type="text" name="lastName" className="form-control" maxLength={50} value={form.lastName} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="email">Email Address</label>
          <input id="email" type="email" name="email" className="form-control" maxLength={100} required value={form.email} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="username">Username</label>
          <input id="username" type="text" name="username" className="form-control" maxLength={50} required value={form.username} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="password">{isEditing ? "New Password (optional)" : "Password"}</label>
          <input id="password" type="password" name="password" className="form-control" maxLength={255} required={!isEditing} autoComplete="new-password" placeholder={isEditing ? "Leave blank to keep the current password" : undefined} value={form.password} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="role">Role</label>
          <input id="role" type="text" name="role" className="form-control" maxLength={50} value={form.role} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="tenantId">Tenant ID</label>
          <input id="tenantId" type="number" name="tenantId" className="form-control" min={1} value={form.tenantId} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="active">Status</label>
          <select id="active" name="active" className="form-select" value={form.active} onChange={onChange} disabled={disabled}>
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>
      </div>
      <div className="mt-4 text-end">
        <button type="button" className="btn btn-secondary me-2" onClick={() => navigate(-1)} disabled={disabled}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={disabled}>{submitText}</button>
      </div>
    </form>
  );
};

export default UserForm;