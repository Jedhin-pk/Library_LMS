import { lazy } from "react";
import type { RouteObject } from "react-router-dom";

const AuthLayout=lazy(()=>import("./AuthLayout"));
const Login = lazy(() => import("./pages/Login"));

export const authRoutes:RouteObject[]=[
    {
        path:"auth",
        element:<AuthLayout/>,
        children:[
            {
                path:"login",element:<Login/>
            }
        ]
    }
];