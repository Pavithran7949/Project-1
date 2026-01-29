import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { FaSignOutAlt, FaClipboardList, FaSearch } from "react-icons/fa";
import "./Dashboard.css";
import { getRoleFromToken } from "../services/Auth";


export default function Dashboard() {
    const [marksheet, setMarksheet] = useState([]);
    const [studentId, setStudentId] = useState("");
    const [error, setError] = useState(false);
    const [table, setTable] = useState(true);

    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const fetchMarksheet = async () => {
        setError(false);
        const res = await api.get("/api/StudentMarksheet/api/GetallMarksheet");
        setMarksheet(res.data);
        setTable(true);
    };

    const fetchMarksheetById = async () => {
        if (!studentId.trim()) {
            alert("Enter Student ID");
            return;
        }

        try {
            setError(false);
            const res = await api.get(
                `/api/StudentMarksheet/api/GetMarksheetById/${studentId}`
            );
            setMarksheet([res.data]);
            setTable(true);
        } catch {
            setError(true);
            setTable(false);
            setMarksheet([]);
        }
    };

    useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/");
    return;
  }

  const role = getRoleFromToken(token);

  if (role !== "Student") {
    navigate("/unauthorized");
    return;
  }

  fetchMarksheet();
}, []);


    const totalOf = useMemo(() => {
        return (m) =>
            Number(m.tamil) +
            Number(m.english) +
            Number(m.maths) +
            Number(m.science) +
            Number(m.social);
    }, []);

    return (
        <div className="dash-page">
            <header className="dash-navbar">
                <div className="brand">
                    <div className="brand-logo">SM</div>
                    <div className="brand-text">
                        <h2>School Marksheet</h2>
                        <p>Student Dashboard</p>
                    </div>
                </div>

                <div className="nav-actions">
                    <span className="role-badge">Role: Student</span>
                    <button className="logout-btn" onClick={logout}>
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            </header>

            <main className="dash-content">
                <section className="action-bar">
                    <div className="action-left">
                        <h3>Marksheet Viewer</h3>
                        <p>Get all marksheets or search by student ID</p>
                    </div>

                    <div className="action-right">
                        <button className="primary-btn" onClick={fetchMarksheet}>
                            <FaClipboardList /> All Marksheet
                        </button>

                        <div className="search-wrap">
                            <input
                                value={studentId}
                                onChange={(e) => {
                                    setStudentId(e.target.value);
                                    setError(false);
                                }}
                                placeholder="Enter Student ID"
                            />
                            <button className="search-btn" onClick={fetchMarksheetById}>
                                <FaSearch />
                            </button>
                        </div>
                    </div>
                </section>

                {error && (
                    <div className="error-banner">
                        Student ID <b>{studentId}</b> is not found.
                    </div>
                )}

                {table && (
                    <section className="card">
                        <div className="table-head">
                            <h4>Marksheet List</h4>
                            <span className="count-pill">Total: {marksheet.length}</span>
                        </div>

                        <div className="table-wrapper">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "120px" }}>Student ID</th>
                                        <th style={{ minWidth: "200px" }}>Name</th>
                                        <th style={{ width: "160px" }}>Department</th>
                                        <th style={{ width: "120px" }}>Tamil</th>
                                        <th style={{ width: "120px" }}>English</th>
                                        <th style={{ width: "120px" }}>Maths</th>
                                        <th style={{ width: "120px" }}>Science</th>
                                        <th style={{ width: "120px" }}>Social</th>
                                        <th style={{ width: "120px" }}>Total</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {marksheet.map((m) => (
                                        <tr key={m.student_Id}>
                                            <td className="id-cell">{m.student_Id}</td>
                                            <td className="name-cell">{m.student_Name}</td>
                                            <td>
                                                <span className="dept-pill">{m.dept}</span>
                                            </td>
                                            <td>{m.tamil}</td>
                                            <td>{m.english}</td>
                                            <td>{m.maths}</td>
                                            <td>{m.science}</td>
                                            <td>{m.social}</td>
                                            <td className="total-cell">{totalOf(m)}</td>
                                        </tr>
                                    ))}

                                    {marksheet.length === 0 && (
                                        <tr>
                                            <td colSpan="9" className="empty-row">
                                                No marksheets found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
