
import { Link } from "react-router-dom";

const sections = [
  { title: "Books", description: "Browse and manage book records.", to: "/dashboard/books" },
  { title: "Authors", description: "Browse authors in the catalog.", to: "/dashboard/authors" },
  { title: "Publishers", description: "Browse publishers in the catalog.", to: "/dashboard/publishers" },
  { title: "Members", description: "Manage library member accounts.", to: "/dashboard/members" },
  { title: "Circulation", description: "View checkout and return tracking availability.", to: "/dashboard/circulation" },
  { title: "Reports", description: "View current library record totals.", to: "/dashboard/reports" },
  { title: "Settings", description: "View application configuration guidance.", to: "/dashboard/settings" },
];

const Dashboard: React.FC = () => (
  <div className="container-fluid">
    <h2>Dashboard</h2>
    <p className="text-muted mb-4">Choose a library section to continue.</p>
    <div className="row g-3">
      {sections.map(section => (
        <div className="col-sm-6 col-xl-4" key={section.title}>
          <Link to={section.to} className="card h-100 shadow-sm text-decoration-none text-reset">
            <div className="card-body">
              <h5 className="card-title">{section.title}</h5>
              <p className="card-text text-muted mb-0">{section.description}</p>
            </div>
          </Link>
        </div>
      ))}
    </div>
  </div>
);

export default Dashboard;