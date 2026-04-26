import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./AdminDashboard.css";
import {
    FaEdit,
    FaTrash,
    FaPlus,
    FaSignOutAlt,
    FaUsers,
    FaUserTimes,
    FaRegBell,
    FaBuilding,
    FaListUl,
} from "react-icons/fa";
import { MdRestore } from "react-icons/md";
import { getRoleFromToken } from "../services/Auth";
import { ConfirmDialog, FeedbackToast } from "../components/FeedbackUI";

export default function AdminDashboard() {
    const [activeMenu, setActiveMenu] = useState("students");

    const [studentsheet, setStudentsheet] = useState([]);
    const [departmentsheet, setDepartmentsheet] = useState([]);

    const [table, setTable] = useState(true);
    const [table1, setTable1] = useState(false);
    const [table2, setTable2] = useState(false);
    const [input, setInput] = useState(false);

    const [studentName, setStudentName] = useState("");
    const [address, setAddress] = useState("");
    const [gender, setGender] = useState("");
    const [bloodgroup, setBloodgroup] = useState("");
    // const [bloodgroupsheet, setBloodgroupsheet] = useState("");
    const [mobilenumber, setMobilenumber] = useState("");
    const [departmentId, setDepartmentId] = useState(""); // ✅ store Dept_Id

    const [deptInput, setDeptInput] = useState(false);
    const [deptCode, setDeptCode] = useState("");
    const [deptName, setDeptName] = useState("");

    const [logs, setLogs] = useState([]);
    const [showNotif, setShowNotif] = useState(false);
    const [unreadLogCount, setUnreadLogCount] = useState(0);
    const [toast, setToast] = useState(null);
    const [confirmDialog, setConfirmDialog] = useState({
        open: false,
        title: "",
        message: "",
        confirmLabel: "Confirm",
        onConfirm: null,
    });


    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editStudent, setEditStudent] = useState({
        student_Id: null,
        student_Name: "",
        dept_Id: "",
        address: "",
        gender: "",
        blood_Group: "",
        mobile_Number: ""
    });

    const navigate = useNavigate();
    const LAST_SEEN_LOG_KEY = "admin_last_seen_log_key";

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const showToast = (message, type = "info") => {
        setToast({ message, type });
    };

    const openConfirmDialog = ({ title, message, confirmLabel = "Confirm", onConfirm }) => {
        setConfirmDialog({
            open: true,
            title,
            message,
            confirmLabel,
            onConfirm,
        });
    };

    const closeConfirmDialog = () => {
        setConfirmDialog({
            open: false,
            title: "",
            message: "",
            confirmLabel: "Confirm",
            onConfirm: null,
        });
    };

    const handleConfirmDialog = async () => {
        const action = confirmDialog.onConfirm;
        closeConfirmDialog();

        if (typeof action === "function") {
            await action();
        }
    };

    const getLogIdentity = (log) => {
        if (!log) return "";
        if (log.id !== undefined && log.id !== null) return `id:${log.id}`;
        if (log.log_Id !== undefined && log.log_Id !== null) return `id:${log.log_Id}`;
        if (log.createdAt) return `time:${new Date(log.createdAt).toISOString()}`;
        return `message:${log.message ?? ""}`;
    };

    const markLogsAsRead = (logList) => {
        if (!Array.isArray(logList) || logList.length === 0) {
            setUnreadLogCount(0);
            return;
        }

        localStorage.setItem(LAST_SEEN_LOG_KEY, getLogIdentity(logList[0]));
        setUnreadLogCount(0);
    };

    const getUnreadCount = (logList) => {
        if (!Array.isArray(logList) || logList.length === 0) return 0;

        const lastSeenKey = localStorage.getItem(LAST_SEEN_LOG_KEY);
        if (!lastSeenKey) return logList.length;

        const seenIndex = logList.findIndex(
            (log) => getLogIdentity(log) === lastSeenKey
        );

        return seenIndex === -1 ? logList.length : seenIndex;
    };

    async function loadLogs(markAsRead = false) {
        try {
            const res = await api.get("/api/StudentMarksheet/api/GetLogs");
            const sortedLogs = [...(res.data ?? [])].sort((a, b) => {
                const aTime = new Date(a.createdAt ?? 0).getTime();
                const bTime = new Date(b.createdAt ?? 0).getTime();
                return bTime - aTime;
            });

            setLogs(sortedLogs);

            if (markAsRead || showNotif) {
                markLogsAsRead(sortedLogs);
            } else {
                setUnreadLogCount(getUnreadCount(sortedLogs));
            }

            return sortedLogs;
        } catch {
            console.log("Failed to load logs");
            return [];
        }
    }

    const getLogTone = (message = "") => {
        const text = message.toLowerCase();

        if (text.includes("delete") || text.includes("removed")) return "danger";
        if (text.includes("restore")) return "success";
        if (text.includes("update") || text.includes("edit")) return "warning";
        if (text.includes("add") || text.includes("create")) return "info";

        return "neutral";
    };

    const formatLogTime = (createdAt) => {
        if (!createdAt) return "Time unavailable";
        return new Date(createdAt).toLocaleString();
    };

    // ✅ Fetch students list
    const fetchallstudents = async () => {
        const res = await api.get("/api/StudentMarksheet/api/GetallStudents");
        setStudentsheet(res.data);
        setTable(true);
        setInput(false);
        setTable1(false);
    };

    // ✅ For dropdown loading ONLY (no table2 changes)
    const fetchDepartmentsForDropdown = async () => {
        const res = await api.get("/api/StudentMarksheet/api/GetAllDepartments");
        setDepartmentsheet(res.data);
    };

    // ✅ Department page list
    const fetchalldepartments = async () => {
        const res = await api.get("/api/StudentMarksheet/api/GetAllDepartments");
        setDepartmentsheet(res.data);
        setTable2(true);
        setDeptInput(false);
    };

    const fetchremovedtudents = async () => {
        const res = await api.get("/api/StudentMarksheet/api/GetRemovedStudents");
        setStudentsheet(res.data);
        setTable1(true);
        setTable(false);
        setInput(false);
    };

    const clearStudentForm = () => {
        setStudentName("");
        setAddress("");
        setGender("");
        setBloodgroup("");
        setMobilenumber("");
        setDepartmentId("");
    };

    const initadd = () => {
        setInput(true);
        setTable(false);
        setTable1(false);
        clearStudentForm();
        setDepartmentId(""); // ✅ reset dept selection
    };

    const initreadd = async (id) => {
        try {
            await api.put(`/api/StudentMarksheet/api/RestoreStudent/${id}`);
            loadLogs();
            showToast("Student restored successfully", "success");
            fetchremovedtudents();
        } catch {
            showToast("Failed to restore student", "error");
        }
    };

    // ✅ Add student (send Dept_Id)
    const addstudent = async () => {
        if (!studentName.trim()) {
            showToast("Student name cannot be empty", "warning");
            return;
        }
        if (!address) {
            showToast("Please enter address", "warning");
            return;
        }
        if (!gender) {
            showToast("Please select gender", "warning");
            return;
        }
        if (!departmentId) {
            showToast("Please select department", "warning");
            return;
        }
        if (!bloodgroup) {
            showToast("Please select blood group", "warning");
            return;
        }
        if (!mobilenumber) {
            showToast("Please enter mobile number", "warning");
            return;
        }


        const dto = {
            student_Name: studentName.trim(),
            dept_Id: Number(departmentId),
            address: address,
            gender: gender,
            blood_Group: bloodgroup,
            mobile_Number: mobilenumber

        };

        try {
            await api.post("/api/StudentMarksheet/api/AddStudent", dto);
            loadLogs();
            showToast("Student added successfully", "success");
            setInput(false);
            clearStudentForm();
            fetchallstudents();
        } catch {
            showToast("Failed to add student", "error");
        }
    };

    const bloodgroupsheet = ["A+ve", "A-ve", "B+ve", "B-ve", "O+ve", "O-ve", "AB+ve", "AB-ve"];
    const gendersheet = ["Male", "Female", "Others"];


    // ✅ Open edit modal
    const initEdit = async (student) => {
        const res = await api.get(
            `/api/StudentMarksheet/api/GetStudentById/${student.student_Id}`
        );

        const data = res.data;

        setEditStudent({
            student_Id: data.student_Id,
            student_Name: data.student_Name,
            dept_Id: data.dept_Id,
            address: data.address,
            gender: data.gender,
            blood_Group: data.blood_Group,
            mobile_Number: data.mobile_Number
        });

        setIsEditOpen(true);
    };

    const closeEditModal = () => {
        setIsEditOpen(false);
        setEditStudent({
            student_Id: null, student_Name: "", dept_Id: "", address: "",
            gender: "",
            blood_Group: "",
            mobile_Number: ""
        });
    };

    // ✅ Update student (send Dept_Id)
    const updateStudent = async () => {
        if (!editStudent.student_Name.trim()) {
            showToast("Student name cannot be empty", "warning");
            return;
        }
        if (!editStudent.dept_Id) {
            showToast("Please select department", "warning");
            return;
        }
        if (!editStudent.address) {
            showToast("Please enter address", "warning");
            return;
        }
        if (!editStudent.mobile_Number) {
            showToast("Please enter mobile number", "warning");
            return;
        }
        if (!editStudent.blood_Group) {
            showToast("Please select blood group", "warning");
            return;
        }
        if (!editStudent.gender) {
            showToast("Please select gender", "warning");
            return;
        }


        const dto = {
            student_Name: editStudent.student_Name.trim(),
            dept_Id: Number(editStudent.dept_Id), // ✅ send dept id
            address: editStudent.address,
            blood_Group: editStudent.blood_Group,
            gender: editStudent.gender,
            mobile_Number: editStudent.mobile_Number

        };

        try {
            await api.put(
                `/api/StudentMarksheet/api/UpdateStudentName/${editStudent.student_Id}`,
                dto
            );
            loadLogs();
            showToast("Student updated successfully", "success");
            closeEditModal();
            fetchallstudents();
        } catch {
            showToast("Failed to update student", "error");
        }
    };

    const initDel = async (id) => {
        openConfirmDialog({
            title: "Delete Student",
            message: "Are you sure you want to delete this student record?",
            confirmLabel: "Delete",
            onConfirm: async () => {
                try {
                    await api.delete(`/api/StudentMarksheet/api/DeleteStudent/${id}`);
                    loadLogs();
                    fetchallstudents();
                    showToast("Student deleted successfully", "success");
                } catch {
                    showToast("Failed to delete student", "error");
                }
            },
        });
    };

    const initDeldept = async (id) => {
        openConfirmDialog({
            title: "Delete Department",
            message: "Are you sure you want to delete this department?",
            confirmLabel: "Delete",
            onConfirm: async () => {
                try {
                    await api.delete(`/api/StudentMarksheet/api/DeleteDepartment/${id}`);
                    loadLogs();
                    fetchalldepartments();
                    showToast("Department deleted successfully", "success");
                } catch {
                    showToast("Failed to delete department", "error");
                }
            },
        });
    };

    const initAddDepartment = () => {
        setDeptInput(true);
        setTable2(false);
        setDeptCode("");
        setDeptName("");
    };

    const adddepartment = async () => {
        if (!deptCode.trim()) {
            showToast("Department code cannot be empty", "warning");
            return;
        }

        if (!deptName.trim()) {
            showToast("Department name cannot be empty", "warning");
            return;
        }

        const dto = {
            dept_Code: deptCode.trim(),
            dept_Name: deptName.trim(),
        };

        try {
            await api.post("/api/StudentMarksheet/api/AddDepartment", dto);
            loadLogs();
            showToast("Department added successfully", "success");
            setDeptInput(false);
            setDeptCode("");
            setDeptName("");
            fetchalldepartments();
            fetchDepartmentsForDropdown();
        } catch {
            showToast("Failed to add department", "error");
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        const role = getRoleFromToken(token);

        if (role !== "Admin") {
            navigate("/unauthorized");
            return;
        }

        const initializeDashboard = async () => {
            await Promise.all([
                fetchallstudents(),
                fetchDepartmentsForDropdown(),
                loadLogs(),
            ]);
        };

        initializeDashboard();
    }, []);


    const openStudents = () => {
        setActiveMenu("students");
        setDeptInput(false);
        fetchallstudents();
    };

    const openDepartments = () => {
        setActiveMenu("departments");
        fetchalldepartments();
        setDeptInput(false);

        setInput(false);
        setTable(false);
        setTable1(false);
        clearStudentForm();
        setIsEditOpen(false);
    };

    const openNotification = async () => {
        await loadLogs(true);
        setShowNotif(true);
    };

    const closeNotification = () => {
        markLogsAsRead(logs);
        setShowNotif(false);
    };

    const totalStudentFormFields = 6;
    const addStudentCompletionCount = [
        studentName.trim(),
        address.trim(),
        gender,
        departmentId,
        bloodgroup,
        mobilenumber,
    ].filter(Boolean).length;
    const editStudentCompletionCount = [
        editStudent.student_Name.trim(),
        editStudent.address.trim(),
        editStudent.gender,
        editStudent.dept_Id,
        editStudent.blood_Group,
        editStudent.mobile_Number,
    ].filter(Boolean).length;

    return (
        <div className="admin-page">
            <header className="admin-navbar">
                <div className="brand">
                    <div className="brand-logo">SM</div>
                    <div className="brand-text">
                        <h2>School Marksheet</h2>
                        <p>Admin Dashboard</p>
                    </div>
                </div>

                <div className="nav-actions">
                    <button
                        className="notif-btn"
                        onClick={openNotification}
                        aria-label="Open activity logs"
                    >
                        <FaRegBell size={16} />
                        {unreadLogCount > 0 && (
                            <span className="notif-badge">
                                {unreadLogCount > 99 ? "99+" : unreadLogCount}
                            </span>
                        )}
                    </button>

                    <span className="welcome-badge">Welcome, Admin</span>

                    <button className="logout-btn" onClick={logout}>
                        <FaSignOutAlt /> Logout
                    </button>
                </div>
            </header>

            <div className="admin-layout">
                <aside className="sidebar">
                    <div className="sidebar-top">
                        <h3>Menu</h3>
                        <p>Administration</p>
                    </div>

                    <button
                        className={`side-btn ${activeMenu === "students" ? "active" : ""}`}
                        onClick={openStudents}
                    >
                        <FaListUl /> Manage Students
                    </button>

                    <button
                        className={`side-btn ${activeMenu === "departments" ? "active" : ""
                            }`}
                        onClick={openDepartments}
                    >
                        <FaBuilding /> Manage Departments
                    </button>
                </aside>

                <main className="admin-content">
                    {activeMenu === "students" && (
                        <>
                            <section className="action-bar">
                                <div className="action-left">
                                    <h3>Student Management</h3>
                                    <p>View, add, edit and delete student details</p>
                                </div>

                                <div className="action-right">
                                    <button className="primary-btn" onClick={fetchremovedtudents}>
                                        <FaUserTimes /> Removed Students
                                    </button>

                                    <button className="primary-btn" onClick={fetchallstudents}>
                                        <FaUsers /> All Students
                                    </button>

                                    <button className="secondary-btn" onClick={initadd}>
                                        <FaPlus /> Add Student
                                    </button>
                                </div>
                            </section>

                            {input && (
                                <section className="card add-card">
                                    <h4>Add Student</h4>

                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Student Name</label>
                                            <input
                                                value={studentName}
                                                onChange={(e) => setStudentName(e.target.value)}
                                                placeholder="Enter student name"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Address</label>
                                            <input
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="Enter Address"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Gender</label>
                                            <select
                                                value={gender}
                                                onChange={(e) => setGender(e.target.value)}
                                            >
                                                <option value="">Select Gender</option>
                                                {gendersheet.map((bg) => (
                                                    <option key={bg} value={bg}>
                                                        {bg}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>Department</label>
                                            <select
                                                value={departmentId}
                                                onChange={(e) => setDepartmentId(e.target.value)}
                                            >
                                                <option value="">Select Department</option>
                                                {departmentsheet.map((d) => (
                                                    <option key={d.dept_Id} value={d.dept_Id}>
                                                        {d.dept_Name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>Blood Group</label>
                                            <select
                                                value={bloodgroup}
                                                onChange={(e) => setBloodgroup(e.target.value)}
                                            >
                                                <option value="">Select Blood Group</option>
                                                {bloodgroupsheet.map((bg) => (
                                                    <option key={bg} value={bg}>
                                                        {bg}
                                                    </option>
                                                ))}
                                            </select>


                                        </div>

                                        <div className="form-group">
                                            <label>Mobile Number</label>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={10}
                                                value={mobilenumber}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, ""); // allow only numbers
                                                    setMobilenumber(value);
                                                }}
                                                placeholder="Enter Mobile Number"
                                            />
                                        </div>


                                        <div className="form-group">
                                            <label style={{ visibility: "hidden" }}>Action</label>
                                            <button className="success-btn" onClick={addstudent}>
                                                <FaPlus /> Add Student
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {table && (
                                <section className="card table-card">
                                    <div className="table-header">
                                        <h4>Students List</h4>
                                        <span className="count-pill">
                                            Total: {studentsheet.length}
                                        </span>
                                    </div>

                                    <div className="table-wrapper">
                                        <table className="pro-table">
                                            <thead>
                                                <tr>


                                                    <th style={{ width: "11%" }}>Student ID</th>
                                                    <th style={{ width: "16%" }}>Student Name</th>
                                                    <th style={{ width: "9%" }}>Gender</th>
                                                    <th style={{ width: "19%" }}>Address</th>
                                                    <th style={{ width: "12%" }}>Department</th>
                                                    <th style={{ width: "10%" }}>Blood Group</th>
                                                    <th style={{ width: "13%" }}>Mobile Number</th>
                                                    <th style={{ width: "10%" }}>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {studentsheet.map((m) => (
                                                    <tr key={m.student_Id}>
                                                        <td className="id-cell">{m.student_Id}</td>
                                                        <td className="name-cell">{m.student_Name}</td>
                                                        <td className="name-cell">{m.gender}</td>
                                                        <td className="name-cell">{m.address}</td>
                                                        <td>
                                                            <span className="dept-pill">{m.dept}</span>
                                                        </td>
                                                        <td className="name-cell">{m.blood_Group}</td>
                                                        <td className="name-cell">{m.mobile_Number}</td>
                                                        <td>
                                                            <div className="action-btns">
                                                                <button
                                                                    className="icon-btn edit"
                                                                    onClick={() => initEdit(m)}
                                                                    title="Edit"
                                                                >
                                                                    <FaEdit />
                                                                </button>

                                                                <button
                                                                    className="icon-btn delete"
                                                                    onClick={() => initDel(m.student_Id)}
                                                                    title="Delete"
                                                                >
                                                                    <FaTrash />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}

                                                {studentsheet.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="empty-row">
                                                            No students found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}

                            {table1 && (
                                <section className="card table-card">
                                    <div className="table-header">
                                        <h4>Removed Students</h4>
                                        <span className="count-pill">
                                            Total: {studentsheet.length}
                                        </span>
                                    </div>

                                    <div className="table-wrapper">
                                        <table className="pro-table">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: "120px" }}>Student ID</th>
                                                    <th>Student Name</th>
                                                    <th style={{ width: "160px" }}>Department</th>
                                                    <th style={{ width: "160px" }}>Actions</th>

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

                                                        <td>
                                                            <div className="action-btns">
                                                                <button
                                                                    className="icon-btn restore"
                                                                    onClick={() => initreadd(m.student_Id)}
                                                                    title="Restore"
                                                                >
                                                                    <MdRestore size={20} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}

                                                {studentsheet.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="empty-row">
                                                            No removed students.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}
                        </>
                    )}

                    {activeMenu === "departments" && (
                        <>
                            <section className="action-bar">
                                <div className="action-left">
                                    <h3>Department Management</h3>
                                    <p>Add and manage departments</p>
                                </div>

                                <div className="action-right">
                                    <button className="primary-btn" onClick={fetchalldepartments}>
                                        <FaUsers /> View Departments
                                    </button>

                                    <button className="secondary-btn" onClick={initAddDepartment}>
                                        <FaPlus /> Add Department
                                    </button>
                                </div>
                            </section>

                            {deptInput && (
                                <section className="card add-card">
                                    <h4>Add Department</h4>

                                    <div className="form-grid dept-grid">
                                        <div className="form-group">
                                            <label>Department Code</label>
                                            <input
                                                value={deptCode}
                                                onChange={(e) => setDeptCode(e.target.value)}
                                                placeholder="Enter department code"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Department Name</label>
                                            <input
                                                value={deptName}
                                                onChange={(e) => setDeptName(e.target.value)}
                                                placeholder="Enter department name"
                                            />
                                        </div>

                                        <div className="form-group dept-actions">
                                            <label style={{ visibility: "hidden" }}>Action</label>
                                            <div className="dept-btns">
                                                <button className="success-btn1" onClick={adddepartment}>
                                                    <FaPlus /> Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {table2 && (
                                <section className="card table-card">
                                    <div className="table-header">
                                        <h4>Department List</h4>
                                        <span className="count-pill">
                                            Total: {departmentsheet.length}
                                        </span>
                                    </div>

                                    <div className="table-wrapper">
                                        <table className="pro-table">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: "140px" }}>Department ID</th>
                                                    <th style={{ width: "200px" }}>Department Code</th>
                                                    <th>Department Name</th>
                                                    <th style={{ width: "140px" }}>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {departmentsheet.map((m) => (
                                                    <tr key={m.dept_Id}>
                                                        <td className="id-cell">{m.dept_Id}</td>
                                                        <td className="name-cell">{m.dept_Code}</td>
                                                        <td>
                                                            <span className="dept-pill">{m.dept_Name}</span>
                                                        </td>

                                                        <td>
                                                            <div className="action-btns">
                                                                <button
                                                                    className="icon-btn delete"
                                                                    onClick={() => initDeldept(m.dept_Id)}
                                                                    title="Delete"
                                                                >
                                                                    <FaTrash />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}

                                                {departmentsheet.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="empty-row">
                                                            No departments found.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                </main>
            </div>

            {/* ✅ Edit modal */}
            {isEditOpen && activeMenu === "students" && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <div className="modal-title">
                            <h3>Edit Student</h3>
                            <button className="modal-close" onClick={closeEditModal}>
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-group">
                                <label>Student Name</label>
                                <input
                                    value={editStudent.student_Name}
                                    onChange={(e) =>
                                        setEditStudent({
                                            ...editStudent,
                                            student_Name: e.target.value,
                                        })
                                    }
                                    placeholder="Enter Student Name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Address</label>
                                <input
                                    value={editStudent.address}
                                    onChange={(e) =>
                                        setEditStudent({
                                            ...editStudent,
                                            address: e.target.value,
                                        })
                                    }
                                    placeholder="Enter Address"
                                />
                            </div>

                            <div className="form-group">
                                <label>Gender</label>
                                <select
                                    value={editStudent.gender}
                                    onChange={(e) =>
                                        setEditStudent({ ...editStudent, gender: e.target.value })
                                    }
                                >
                                    <option value="">Select Gender</option>
                                    {gendersheet.map((bg) => (
                                        <option key={bg} value={bg}>
                                            {bg}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Department</label>
                                <select
                                    value={editStudent.dept_Id}
                                    onChange={(e) =>
                                        setEditStudent({ ...editStudent, dept_Id: e.target.value })
                                    }
                                >
                                    <option value="">Select Department</option>
                                    {departmentsheet.map((d) => (
                                        <option key={d.dept_Id} value={d.dept_Id}>
                                            {d.dept_Name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Blood Group</label>
                                <select
                                    value={editStudent.blood_Group}
                                    onChange={(e) =>
                                        setEditStudent({ ...editStudent, blood_Group: e.target.value })
                                    }
                                >
                                    <option value="">Select Blood Group</option>
                                    {bloodgroupsheet.map((bg) => (
                                        <option key={bg} value={bg}>
                                            {bg}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Mobile Number</label>
                                <input
                                    maxLength={10}
                                    value={editStudent.mobile_Number}
                                    onChange={(e) =>
                                        setEditStudent({
                                            ...editStudent,
                                            mobile_Number: e.target.value.replace(/\D/g, ""),
                                        })
                                    }
                                    placeholder="Enter Number"
                                />
                            </div>

                        </div>

                        <div className="modal-actions">
                            <button className="primary-btn" onClick={updateStudent}>
                                Save Changes
                            </button>

                            <button className="danger-btn" onClick={closeEditModal}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showNotif && (
                <div className="notif-overlay" onClick={closeNotification}>
                    <div className="notif-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="notif-header">
                            <div>
                                <h3>Activity Logs</h3>
                                <p className="notif-subtitle">
                                    Unified notification logger for all recent actions
                                </p>
                            </div>

                            <button
                                className="notif-close"
                                onClick={closeNotification}
                                aria-label="Close activity logs"
                            >
                                x
                            </button>
                        </div>

                        <div className="notif-toolbar">
                            <span className="notif-meta">{logs.length} events recorded</span>
                            <button
                                type="button"
                                className="notif-refresh"
                                onClick={() => loadLogs(true)}
                            >
                                Refresh
                            </button>
                        </div>

                        <div className="notif-body">
                            {logs.length === 0 ? (
                                <div className="notif-empty">
                                    <div>
                                        <h4>No activity yet</h4>
                                        <p>
                                            Actions such as add, update, delete, restore, and
                                            department changes will appear here.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <ul className="log-list">
                                    {logs.map((log, index) => (
                                        <li
                                            key={
                                                getLogIdentity(log) ||
                                                `${log.message ?? "log"}-${index}`
                                            }
                                            className={`log-item tone-${getLogTone(log.message)}`}
                                        >
                                            <span className="log-indicator" />
                                            <div className="log-content">
                                                <p className="log-message">{log.message}</p>
                                                <div className="log-meta">
                                                    <span>{formatLogTime(log.createdAt)}</span>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={confirmDialog.open}
                title={confirmDialog.title}
                message={confirmDialog.message}
                confirmLabel={confirmDialog.confirmLabel}
                onCancel={closeConfirmDialog}
                onConfirm={handleConfirmDialog}
            />

            <FeedbackToast toast={toast} onClose={() => setToast(null)} />

        </div>
    );
}




