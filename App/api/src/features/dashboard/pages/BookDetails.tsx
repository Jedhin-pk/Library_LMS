import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBooks, type Book } from "../../../services/bookService";
import SortablePaginatedTable, { type TableColumn } from "../components/SortablePaginatedTable";

const BookDetails: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("all");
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

  const filteredBooks = books.filter(book => {
    const authorName = [book.author?.firstName, book.author?.lastName].filter(Boolean).join(" ");
    const matchesSearch = [
      book.title, authorName, book.isbn, book.publisher?.name, book.language, book.location, book.bookId,
    ].some(value => String(value ?? "").toLowerCase().includes(search.trim().toLowerCase()));
    const isAvailable = (book.copiesAvailable ?? 0) > 0;
    return matchesSearch && (availability === "all" || (availability === "available" ? isAvailable : !isAvailable));
  });

  const columns: TableColumn<Book>[] = [
    { key: "number", title: "#", value: book => book.bookId, render: (_book, index) => index + 1 },
    { key: "title", title: "Title", value: book => book.title, render: book => book.title },
    { key: "author", title: "Author", value: book => [book.author?.firstName, book.author?.lastName].filter(Boolean).join(" "), render: book => [book.author?.firstName, book.author?.lastName].filter(Boolean).join(" ") || "-" },
    { key: "isbn", title: "ISBN", value: book => book.isbn, render: book => book.isbn || "-" },
    { key: "publisher", title: "Publisher", value: book => book.publisher?.name, render: book => book.publisher?.name || "-" },
    { key: "copiesAvailable", title: "Copies Available", value: book => book.copiesAvailable ?? 0, render: book => book.copiesAvailable ?? 0 },
    { key: "totalCopies", title: "Total Copies", value: book => book.totalCopies ?? 0, render: book => book.totalCopies ?? book.copiesAvailable ?? 0 },
    { key: "language", title: "Language", value: book => book.language, render: book => book.language },
    { key: "location", title: "Location", value: book => book.location, render: book => book.location },
    { key: "status", title: "Status", value: book => (book.copiesAvailable ?? 0) > 0 ? 1 : 0, render: book => {
      const available = (book.copiesAvailable ?? 0) > 0;
      return <span className={`badge ${available ? "bg-success" : "bg-danger"}`}>{available ? "Available" : "Out of stock"}</span>;
    } },
    { key: "actions", title: "Actions", sortable: false, render: book => <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(`/dashboard/books/edit/${book.bookId}`)}>Edit</button> },
  ];

  return (
    <div className="container-fluid">
      <div className="page-heading">
        <div><h2>Book List</h2><p>Browse and manage the books in your catalog.</p></div>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard/books/add")}>+ Add Book</button>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={() => setReload(value => value + 1)}>Retry</button>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-header bg-white p-3">
          <div className="row g-2">
            <div className="col"><input className="form-control" type="search" aria-label="Filter books" placeholder="Filter by title, author, ISBN, publisher, or location..." value={search} onChange={event => setSearch(event.target.value)} /></div>
            <div className="col-md-3"><select className="form-select" aria-label="Filter by availability" value={availability} onChange={event => setAvailability(event.target.value)}><option value="all">All availability</option><option value="available">Available</option><option value="unavailable">Out of stock</option></select></div>
          </div>
        </div>
        <div className="card-body p-0">
          <SortablePaginatedTable rows={filteredBooks} columns={columns} rowKey={book => book.bookId} initialSort="title" resetKey={`${search}|${availability}`} loading={loading} loadingMessage="Loading books..." emptyMessage="No matching books found." />
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
