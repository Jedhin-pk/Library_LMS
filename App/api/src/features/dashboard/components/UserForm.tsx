import React from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentRole } from "../../../services/authService";
import { adminPermissionOptions } from "./userPermissions";

export type UserFormData = {
  userId: number;
  firstName: string;
  lastName: string;
  gender: string;
  age: number | "";
  phoneNumber: string;
  email: string;
  password: string;
  role: string;
  permissions: string[];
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
  const canManageAdmins = getCurrentRole()?.toLowerCase() === "superadmin";

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      {isEditing && <div className="mb-3"><label className="form-label" htmlFor="userId">User ID</label><input id="userId" className="form-control" value={form.userId} readOnly /></div>}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="firstName">First Name</label>
          <input id="firstName" type="text" name="firstName" className="form-control" maxLength={50} required value={form.firstName} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="lastName">Last Name</label>
          <input id="lastName" type="text" name="lastName" className="form-control" maxLength={50} required value={form.lastName} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="gender">Gender</label>
          <select id="gender" name="gender" className="form-select" required value={form.gender} onChange={onChange} disabled={disabled}>
            <option value="">Select gender</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="age">Age</label>
          <input id="age" type="number" name="age" className="form-control" min={1} max={120} required value={form.age} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-4">
          <label className="form-label" htmlFor="phoneNumber">Phone Number</label>
          <input id="phoneNumber" type="tel" name="phoneNumber" className="form-control" maxLength={20} required value={form.phoneNumber} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="role">Role</label>
          <select id="role" name="role" className="form-select" required value={form.role} onChange={onChange} disabled={disabled}>
            <option value="Member">Member</option>{canManageAdmins && <option value="Admin">Admin</option>}
          </select>
        </div>
        {form.role === "Admin" && <>
          <div className="col-md-6">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input id="email" type="email" name="email" className="form-control" maxLength={100} required value={form.email} onChange={onChange} disabled={disabled} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="password">{isEditing ? "New Password (optional)" : "Password"}</label>
            <input id="password" type="password" name="password" className="form-control" minLength={8} maxLength={128} required={!isEditing} autoComplete="new-password" placeholder={isEditing ? "Leave blank to keep the current password" : undefined} value={form.password} onChange={onChange} disabled={disabled} />
          </div>
          <fieldset className="col-12">
            <legend className="form-label fs-6">Additional page permissions</legend>
            <div className="d-flex flex-wrap gap-3">
              {adminPermissionOptions.map(option => (
                <label key={option.value} className="form-check">
                  <input className="form-check-input" type="checkbox" name="permissions" value={option.value} checked={form.permissions.includes(option.value)} disabled={disabled} onChange={onChange} />
                  <span className="form-check-label">{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </>}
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