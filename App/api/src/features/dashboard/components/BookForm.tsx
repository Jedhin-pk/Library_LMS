import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthors, getPublishers, type Author, type Publisher } from "../../../services/catalogService";

export type BookFormData = {
  title: string;
  authorId: number | "";
  isbn: string;
  publisherId: number | "";
  copiesAvailable: number | "";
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
};

const BookForm: React.FC<Props> = ({ form, onChange, onSubmit, submitText, disabled = false }) => {
  const navigate = useNavigate();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loadingReferences, setLoadingReferences] = useState(true);
  const [referenceError, setReferenceError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    Promise.all([getAuthors(), getPublishers()])
      .then(([authorResponse, publisherResponse]) => {
        if (isCurrent) {
          setAuthors(authorResponse.data);
          setPublishers(publisherResponse.data);
        }
      })
      .catch(() => {
        if (isCurrent) setReferenceError("Could not load authors and publishers. Check the API connection and retry.");
      })
      .finally(() => {
        if (isCurrent) setLoadingReferences(false);
      });

    return () => { isCurrent = false; };
  }, []);

  const referenceListsUnavailable = loadingReferences || Boolean(referenceError) || authors.length === 0 || publishers.length === 0;

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      {referenceError && <div className="alert alert-danger" role="alert">{referenceError}</div>}
      {!loadingReferences && !referenceError && authors.length === 0 && <div className="alert alert-warning" role="status">Add an author before creating a book.</div>}
      {!loadingReferences && !referenceError && publishers.length === 0 && <div className="alert alert-warning" role="status">Add a publisher before creating a book.</div>}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="title">Title</label>
          <input id="title" type="text" name="title" className="form-control" maxLength={200} required value={form.title} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="authorId">Author</label>
          <select id="authorId" name="authorId" className="form-select" required value={form.authorId} onChange={onChange} disabled={disabled || loadingReferences || Boolean(referenceError) || authors.length === 0}>
            <option value="">{loadingReferences ? "Loading authors..." : "Select an author"}</option>
            {authors.map(author => <option key={author.authorId} value={author.authorId}>{[author.firstName, author.lastName].filter(Boolean).join(" ") || `Author #${author.authorId}`}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="isbn">ISBN</label>
          <input id="isbn" type="text" name="isbn" className="form-control" maxLength={20} value={form.isbn} onChange={onChange} disabled={disabled} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="publisherId">Publisher</label>
          <select id="publisherId" name="publisherId" className="form-select" required value={form.publisherId} onChange={onChange} disabled={disabled || loadingReferences || Boolean(referenceError) || publishers.length === 0}>
            <option value="">{loadingReferences ? "Loading publishers..." : "Select a publisher"}</option>
            {publishers.map(publisher => <option key={publisher.publisherId} value={publisher.publisherId}>{publisher.name || `Publisher #${publisher.publisherId}`}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="copiesAvailable">Copies Available</label>
          <input id="copiesAvailable" type="number" name="copiesAvailable" className="form-control" min={0} value={form.copiesAvailable} onChange={onChange} disabled={disabled} />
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
        <button type="submit" className="btn btn-primary" disabled={disabled || loadingReferences || Boolean(referenceError) || referenceListsUnavailable}>{submitText}</button>
      </div>
    </form>
  );
};

export default BookForm;
