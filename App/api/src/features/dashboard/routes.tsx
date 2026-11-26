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
          { path: "books", element: <BookDetails /> },
          { path: "bookdetails", element: <BookDetails /> },
          { path: "members", element: <Users /> },
          { path: "users", element: <Users /> },
          { path: "authors", element: <Authors /> },
          { path: "publishers", element: <Publishers /> },
          { path: "circulation", element: <Circulation /> },
          { path: "reports", element: <Reports /> },
          { path: "settings", element: <Settings /> },
          { path: "bookmanages", element: <BookManages /> },
          { path: "books/add", element: <AddBook />}, 
          { path: "books/edit/:id", element: <EditBook />},
          { path: "users/add", element: <AddUser /> },
          { path: "users/edit/:id", element: <EditUser /> },
        ],
      }
    ]   
  },
];
