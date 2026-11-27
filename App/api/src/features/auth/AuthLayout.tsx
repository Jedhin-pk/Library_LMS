import React from "react";
import { Outlet } from "react-router-dom";

const AuthLayout:React.FC=()=>{
    return(
       <div
          className="auth-layout min-vh-100 d-flex align-items-center justify-content-center"
          style={{
            background: "linear-gradient(135deg, #392330ff, #7b73e5)",
          }}
        >
            <main className="min-h-screen bg-red-500">
                <Outlet/>
            </main>
        </div>
    )
};
export default AuthLayout;