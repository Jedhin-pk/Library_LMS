import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBooks, type Book } from "../../../services/bookService";

const BookDetails: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;

    const loadBooks = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getBooks();
        if (isCurrent) {
          setBooks(response.data);
        }
      } catch {
        if (isCurrent) {
          setError("Could not load books from the database. Check that the API is running and try again.");
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void loadBooks();
    return () => {
      isCurrent = false;
    };
  }, [reload]);

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Book List</h4>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard/books/add")}>+ Add Book</button>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={() => setReload(value => value + 1)}>Retry</button>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Publisher</th>
                <th>Copies Available</th>
                <th>Language</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-4">Loading books...</td></tr>
              ) : books.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-4">No books found.</td></tr>
              ) : books.map((book, index) => {
                const available = (book.copiesAvailable ?? 0) > 0;
                const authorName = [book.author?.firstName, book.author?.lastName].filter(Boolean).join(" ");

                return (
                  <tr key={book.bookId}>
                    <td>{index + 1}</td>
                    <td>{book.title}</td>
                    <td>{authorName || "-"}</td>
                    <td>{book.isbn || "-"}</td>
                    <td>{book.publisher?.name || "-"}</td>
                    <td>{book.copiesAvailable ?? 0}</td>
                    <td>{book.language}</td>
                    <td>{book.location}</td>
                    <td>
                      <span className={`badge ${available ? "bg-success" : "bg-danger"}`}>
                        {available ? "Available" : "Out of stock"}
                      </span>
                    </td>
                    <td className="text-center">
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(`/dashboard/books/edit/${book.bookId}`)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
