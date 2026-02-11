import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { FaSignOutAlt, FaUsers, FaPen } from "react-icons/fa";
import "./StaffDashboard.css";
import { getRoleFromToken } from "../services/Auth";
import { FeedbackToast } from "../components/FeedbackUI";


export default function StaffDashboard() {
    const [studentsheet, setStudentsheet] = useState([]);
    const [table, setTable] = useState(true);
    const [input, setInput] = useState(false);

    const [studentid, setStudentid] = useState("");
    const [maths, setmaths] = useState("");
    const [science, setscience] = useState("");
    const [tamil, settamil] = useState("");
    const [social, setsocial] = useState("");
    const [english, setenglish] = useState("");
    const [toast, setToast] = useState(null);

    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const showToast = (message, type = "info") => {
        setToast({ message, type });
    };

    const fetchallstudents = async () => {
        const res = await api.get("/api/StudentMarksheet/api/GetallStudents");
        setStudentsheet(res.data);
        setTable(true);
        setInput(false);
    };

    const initadd = () => {
        setInput(true);
        setTable(false);
        setStudentid("");
        setmaths("");
        setscience("");
        settamil("");
        setsocial("");
        setenglish("");
    };

    const addstudent = async () => {
        if (!studentid.trim()) {
            showToast("Enter Student ID", "warning");
            return;
        }

        const dto = {
            id: studentid,
            maths,
            science,
            tamil,
            english,
            social,
        };

        try {
            await api.put(`/api/StudentMarksheet/api/UpdateMarksheet/${studentid}`, dto);
            showToast(`Student ID ${studentid} marks updated successfully`, "success");
            setInput(false);
            fetchallstudents();
        }
        catch (err) {
            showToast("Student not found", "error");
            console.log(err);
            setStudentid("");
            setenglish("");
            settamil("");
            setsocial("");
            setscience("");
        }


    };

    useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/");
    return;
  }

  const role = getRoleFromToken(token);

  if (role !== "Staff") {
    navigate("/unauthorized");
    return;
  }

  const initializeData = async () => {
    await fetchallstudents();
  };

  initializeData();
}, []);


    return (
        <div className="dash-page">
            <header className="dash-navbar">
                <div className="brand">
                    <div className="brand-logo">SM</div>
                    <div className="brand-text">
                        <h2>School Marksheet</h2>
                        <p>Staff Dashboard</p>
                    </div>
                </div>

                <div className="nav-actions">
                    <span className="role-badge">Role: Staff</span>
                    <button className="logout-btn" onClick={logout}>
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            </header>

            <main className="dash-content">
                <section className="action-bar">
                    <div className="action-left">
                        <h3>Student Marksheet Update</h3>
                        <p>View student list and update marks</p>
                    </div>

                    <div className="action-right">
                        <button className="primary-btn" onClick={fetchallstudents}>
                            <FaUsers /> All Students
                        </button>

                        <button className="secondary-btn" onClick={initadd}>
                            <FaPen /> Update Marksheet
                        </button>
                    </div>
                </section>

                {input && (
                    <section className="card">
                        <div className="card-head">
                            <h4>Update Marksheet</h4>
                            <span className="hint">Enter marks and update</span>
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Student ID</label>
                                <input
                                    value={studentid}
                                    onChange={(e) => setStudentid(e.target.value)}
                                    placeholder="Enter student ID"
                                />
                            </div>

                            <div className="form-group">
                                <label>Tamil</label>
                                <input
                                    value={tamil}
                                    onChange={(e) => settamil(e.target.value)}
                                    placeholder="Tamil"
                                />
                            </div>

                            <div className="form-group">
                                <label>English</label>
                                <input
                                    value={english}
                                    onChange={(e) => setenglish(e.target.value)}
                                    placeholder="English"
                                />
                            </div>

                            <div className="form-group">
                                <label>Maths</label>
                                <input
                                    value={maths}
                                    onChange={(e) => setmaths(e.target.value)}
                                    placeholder="Maths"
                                />
                            </div>

                            <div className="form-group">
                                <label>Science</label>
                                <input
                                    value={science}
                                    onChange={(e) => setscience(e.target.value)}
                                    placeholder="Science"
                                />
                            </div>

                            <div className="form-group">
                                <label>Social</label>
                                <input
                                    value={social}
                                    onChange={(e) => setsocial(e.target.value)}
                                    placeholder="Social"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ visibility: "hidden" }}>Action</label>
                                <button className="success-btn" onClick={addstudent}>
                                    Update
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {table && (
                    <section className="card">
                        <div className="table-head">
                            <h4>Students List</h4>
                            <span className="count-pill">Total: {studentsheet.length}</span>
                        </div>

                        <div className="table-wrapper">
                            <table className="pro-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: "140px" }}>Student ID</th>
                                        <th>Student Name</th>
                                        <th style={{ width: "180px" }}>Department</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentsheet.map((m) => (
                                        <tr key={m.student_Id}>
                                            <td className="id-cell">{m.student_Id}</td>
                                            <td className="name-cell">{m.student_Name}</td>
                                            <td>
                                                <span className="dept-pill">{m.dept}</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {studentsheet.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="empty-row">
                                                No students found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
            </main>

            <FeedbackToast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
