import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "../../ProtectedRoute";

const DashboardLayout=lazy(()=>import("./DashboardLayout"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const BookDetails = lazy(() => import("./pages/BookDetails"));
const Users = lazy(() => import("./pages/Users"));
const Authors = lazy(() => import("./pages/Authors"));
const Publishers = lazy(() => import("./pages/Publishers"));
const Circulation = lazy(() => import("./pages/Circulation"));
const Reports = lazy(() => import("./pages/Reports"));
const Settings = lazy(() => import("./pages/Settings"));
const BookManages=lazy(()=>import("./pages/BookManages"));
const AddBook=lazy(()=>import("./pages/AddBook"));
const EditBook=lazy(()=>import("./pages/EditBook"));
const AddUser=lazy(()=>import("./pages/AddUser"));
const EditUser=lazy(()=>import("./pages/EditUser"));



export const dashBoardRoutes: RouteObject[] = [
  {
     element: <ProtectedRoute />,
     children: 
     [
      {
        path: "dashboard",
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "books", element: <ProtectedRoute permission="Books" />, children: [{ index: true, element: <BookDetails /> }] },
          { path: "bookdetails", element: <ProtectedRoute permission="Books" />, children: [{ index: true, element: <BookDetails /> }] },
          { path: "members", element: <ProtectedRoute permission="Members" />, children: [{ index: true, element: <Users /> }] },
          { path: "users", element: <ProtectedRoute permission="Members" />, children: [{ index: true, element: <Users /> }] },
          { path: "authors", element: <ProtectedRoute permission="Authors" />, children: [{ index: true, element: <Authors /> }] },
          { path: "publishers", element: <ProtectedRoute permission="Publishers" />, children: [{ index: true, element: <Publishers /> }] },
          { path: "circulation", element: <ProtectedRoute permission="Circulation" />, children: [{ index: true, element: <Circulation /> }] },
          { path: "reports", element: <ProtectedRoute permission="Reports" />, children: [{ index: true, element: <Reports /> }] },
          { path: "settings", element: <ProtectedRoute permission="Settings" />, children: [{ index: true, element: <Settings /> }] },
          { path: "bookmanages", element: <ProtectedRoute permission="Books" />, children: [{ index: true, element: <BookManages /> }] },
          { path: "books/add", element: <ProtectedRoute permission="Books" />, children: [{ index: true, element: <AddBook /> }] },
          { path: "books/edit/:id", element: <ProtectedRoute permission="Books" />, children: [{ index: true, element: <EditBook /> }] },
          { path: "users/add", element: <ProtectedRoute permission="Members" />, children: [{ index: true, element: <AddUser /> }] },
          { path: "users/edit/:id", element: <ProtectedRoute permission="Members" />, children: [{ index: true, element: <EditUser /> }] },
        ],
      }
    ]   
  },
];
