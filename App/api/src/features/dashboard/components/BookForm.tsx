import React from "react";
import { useNavigate } from "react-router-dom";

export type BookFormData = {
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  totalCopies: number | "";
  language: string;
  location: string;
  tenantId: number | "";
  active: number;
};

type Props = {
  form: BookFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: () => void;
  submitText: string;
  disabled?: boolean;
  checkedOutCopies?: number;
};

const BookForm: React.FC<Props> = ({ form, onChange, onSubmit, submitText, disabled = false, checkedOutCopies = 0 }) => {
  const navigate = useNavigate();
  const availableCopies = form.totalCopies === "" ? "" : Math.max(0, form.totalCopies - checkedOutCopies);

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="title">Title</label>
          <input id="title" type="text" name="title" className="form-control" maxLength={200} required value={form.title} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="author">Author (optional)</label>
          <input id="author" type="text" name="author" className="form-control" maxLength={120} value={form.author} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="isbn">ISBN</label>
          <input id="isbn" type="text" name="isbn" className="form-control" maxLength={20} value={form.isbn} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="publisher">Publisher (optional)</label>
          <input id="publisher" type="text" name="publisher" className="form-control" maxLength={100} value={form.publisher} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="totalCopies">Total Copies</label>
          <input id="totalCopies" type="number" name="totalCopies" className="form-control" min={checkedOutCopies} required value={form.totalCopies} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="copiesAvailable">Available Copies (calculated)</label>
          <input id="copiesAvailable" type="number" className="form-control" value={availableCopies} readOnly />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="language">Language</label>
          <input id="language" type="text" name="language" className="form-control" maxLength={50} required value={form.language} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="location">Shelf Location</label>
          <input id="location" type="text" name="location" className="form-control" maxLength={100} required value={form.location} onChange={onChange} disabled={disabled} />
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

export default BookForm;
