import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../../services/authService";



interface LoginForm{
  email:string;
  password:string;
}

const Login: React.FC = () => {
const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });
const [errors,setErrors]=useState<Partial<LoginForm>>({});
const [submitted,setSubmitted]=useState(false);
const navigate = useNavigate();

const validate=():boolean=>{
const newErrors: Partial<LoginForm> = {};

  if(!form.email){
    newErrors.email="Email is required";
  }
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }
  if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
}

const handleSubmit=async (e:React.FormEvent)=>{
  debugger;
  e.preventDefault();
  setSubmitted(true);

  if (!validate()) return;

  try {
    await login(form);
    navigate("/dashboard"); // redirect after success
  } catch (error) {
    setErrors({ password: "Invalid email or password" });
  }
}

  return (
    <div className="card shadow-lg border-0" style={{ width: "380px" }}>
      <div className="card-body p-4">
        <h3 className="text-center mb-4 fw-bold">Login</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className={`form-control ${
                submitted && errors.email ? "is-invalid" : ""
              }`}
              placeholder="Enter email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
            <div className="invalid-feedback">
              {errors.email}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className={`form-control ${
                submitted && errors.password ? "is-invalid" : ""
              }`}
              placeholder="Enter password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
            <div className="invalid-feedback">
              {errors.password}
            </div>
          </div>
            
            
          <button className="btn btn-primary w-100">
            Login
          </button>
        </form>

        <div className="text-center mt-3">
          <small className="text-muted">
            Forgot password?
          </small>
        </div>
      </div>
    </div>
  );
};

export default Login;
