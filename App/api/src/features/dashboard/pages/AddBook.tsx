import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBook, type BookWrite } from "../../../services/bookService";
import BookForm, { type BookFormData } from "../components/BookForm";

const AddBook: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<BookFormData>({
    title: "",
    authorId: "",
    isbn: "",
    publisherId: "",
    copiesAvailable: "",
    language: "",
    location: "",
    tenantId: "",
    active: 1,
  });
  const [error, setError] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      const book: BookWrite = {
        title: form.title.trim(),
        authorId: Number(form.authorId),
        isbn: form.isbn.trim() || null,
        publisherId: Number(form.publisherId),
        copiesAvailable: form.copiesAvailable === "" ? null : Number(form.copiesAvailable),
        language: form.language.trim(),
        location: form.location.trim(),
        tenantId: form.tenantId === "" ? null : Number(form.tenantId),
        active: form.active,
      };
      await createBook(book);
      navigate("/dashboard/bookdetails");
    } catch (requestError) {
      setError(axiosErrorMessage(requestError, "Could not save the book."));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    const numericFields = ["authorId", "publisherId", "copiesAvailable", "tenantId", "active"];
    setForm(current => ({ ...current, [name]: numericFields.includes(name) ? (value === "" ? "" : Number(value)) : value }));
  };

  return (
    <div className="container">
      <div className="card shadow-sm">
        <div className="card-header"><h5>Add Book</h5></div>
        <div className="card-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <BookForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitText="Add Book" disabled={saving} />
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

export default AddBook;