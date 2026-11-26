
import React, { useEffect, useState } from "react";
import { deleteUser, getUsers, type User } from "../../../services/userService";
import { useNavigate } from "react-router-dom";

const Users: React.FC=()=>{

    const [users, setUsers] = useState<User[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
                loadUsers();
            }, []);    

    const loadUsers = async () => {
        try {
            const res = await getUsers();
            setUsers(res.data);
        } catch (error) {
            console.error("Failed to load users", error);
        }
        };

    const handleDelete = (id: number) => {
        if (window.confirm("Are you sure?")) {
        deleteUser(id).then(() => loadUsers());
        }
    };
    return(
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>User List</h4>
                <button className="btn btn-primary" onClick={() => navigate("/dashboard/users/add")}>+ Add User</button>
            </div>
              <div className="card shadow-sm">
                <div className="card-body p-0">   
                    <table className="table table-hover mb-0">
                        <thead className="table-light">
                            <tr>
                                <th>#</th>
                                <th>First Name</th>
                                <th>Last Name</th>
                                <th>Email</th>
                                <th>User Name</th>
                                <th>Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u,index) => (
                                <tr key={u.userId}>
                                    <td>{index + 1}</td>
                                    <td>{u.firstName}</td>
                                    <td >{u.lastName}</td>
                                    <td >{u.email}</td>
                                    <td >{u.username}</td>
                                    <td >{u.role}</td>
                                    <td>
                                        <button
                                        className="btn btn-sm btn-warning me-2"
                                        onClick={() => navigate(`/dashboard/users/edit/${u.userId}`)}
                                        >
                                        Edit
                                        </button>
                                        <button
                                        className="btn btn-sm btn-danger"
                                        onClick={() => handleDelete(u.userId)}
                                        >
                                        Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

    );
}

export default Users;
