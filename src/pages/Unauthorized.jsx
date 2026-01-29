import { useNavigate } from "react-router-dom";
import { FaLock, FaArrowLeft } from "react-icons/fa";
import "./Unauthorized.css";
import { useEffect } from "react";


export default function Unauthorized() {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate("/");
        }, 5000);

        return () => clearTimeout(timer);
    }, []);


    return (
        <div className="unauth-page">
            <div className="unauth-card">

                <div className="unauth-icon">
                    <FaLock size={50} />
                </div>

                <h1>403</h1>
                <h2>Access Denied</h2>

                <p>
                    You do not have permission to access this page.
                    Please login with an authorized account.
                </p>

                <button className="back-btn" onClick={() => navigate("/")}>
                    <FaArrowLeft /> Go to Login
                </button>

            </div>
        </div>
    );
}
