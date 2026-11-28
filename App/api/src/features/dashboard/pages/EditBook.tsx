import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBook, updateBook, type Book, type BookWrite } from "../../../services/bookService";
import BookForm, { type BookFormData } from "../components/BookForm";
import { formatDateDDMMYYYY } from "../../../services/dateFormat";

const emptyForm: BookFormData = {
  title: "",
  author: "",
  isbn: "",
  publisher: "",
  totalCopies: "",
  language: "",
  location: "",
  tenantId: "",
  active: 1,
};

const EditBook: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState<BookFormData>(emptyForm);
  const [book, setBook] = useState<Book | null>(null);
  const [checkedOutCopies, setCheckedOutCopies] = useState(0);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const loadBook = async () => {
      const bookId = Number(id);
      if (!Number.isInteger(bookId) || bookId <= 0) {
        setError("Invalid book ID.");
        setLoading(false);
        return;
      }

      try {
        const response = await getBook(bookId);
        if (!isCurrent) return;
        const loaded = response.data;
        setBook(loaded);
        setCheckedOutCopies(Math.max(0, loaded.totalCopies - (loaded.copiesAvailable ?? 0)));
        setForm({
          title: loaded.title,
          author: loaded.author ?? "",
          isbn: loaded.isbn ?? "",
          publisher: loaded.publisher ?? "",
          totalCopies: loaded.totalCopies,
          language: loaded.language,
          location: loaded.location,
          tenantId: loaded.tenantId ?? "",
          active: loaded.active ?? 1,
        });
      } catch {
        if (isCurrent) setError("Could not load this book. Check the API connection and try again.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    void loadBook();
    return () => { isCurrent = false; };
  }, [id]);

  const handleSubmit = async () => {
    const bookId = Number(id);
    setError("");
    setSaving(true);
    try {
      const changes: BookWrite = {
        title: form.title.trim(),
        author: form.author.trim() || null,
        isbn: form.isbn.trim() || null,
        publisher: form.publisher.trim() || null,
        totalCopies: Number(form.totalCopies),
        language: form.language.trim(),
        location: form.location.trim(),
        tenantId: form.tenantId === "" ? null : Number(form.tenantId),
        active: form.active,
      };
      await updateBook(bookId, changes);
      navigate("/dashboard/bookdetails");
    } catch (requestError) {
      setError(axiosErrorMessage(requestError, "Could not update the book."));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    const numericFields = ["totalCopies", "tenantId", "active"];
    setForm(current => ({ ...current, [name]: numericFields.includes(name) ? (value === "" ? "" : Number(value)) : value }));
  };

  return (
    <div className="container">
      <div className="card shadow-sm">
        <div className="card-header"><h5>Edit Book</h5></div>
        <div className="card-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {loading ? <p>Loading book...</p> : book && <>
            <BookForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitText="Update Book" disabled={saving} checkedOutCopies={checkedOutCopies} />
            <hr />
            <h6>Database metadata</h6>
            <dl className="row mb-0">
              <dt className="col-sm-3">Book ID</dt><dd className="col-sm-9">{book.bookId}</dd>
              <dt className="col-sm-3">Created By ID</dt><dd className="col-sm-9">{book.createdById ?? "-"}</dd>
              <dt className="col-sm-3">Created Date</dt><dd className="col-sm-9">{formatDateDDMMYYYY(book.createdDate)}</dd>
              <dt className="col-sm-3">Updated By ID</dt><dd className="col-sm-9">{book.updatedById ?? "-"}</dd>
              <dt className="col-sm-3">Updated Date</dt><dd className="col-sm-9">{formatDateDDMMYYYY(book.updatedDate)}</dd>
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

export default EditBook;