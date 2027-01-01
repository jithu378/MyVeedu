import { Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { BASEURL } from "../../config";

function ProtectedRoute({ children }) {

    let token = localStorage.getItem("accessToken");

    let [isAuthenticated, setIsAuthenticated] = useState(false);
    let [isChecking, setIsChecking] = useState(true);

    useEffect(() => {

        const verifyUser = async () => {
            try {
                const res = await axios.get(
                    `${BASEURL}/api/auth/verify`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (res.data.success) {
                    setIsAuthenticated(true);
                }

            } catch (error) {
                localStorage.removeItem("accessToken");
                setIsAuthenticated(false);
            } finally {
                setIsChecking(false);
            }
        };

        if (token) {
            verifyUser();
        } else {
            setIsChecking(false);
        }

    }, [token]);

    if (isChecking) {
        return <p>Checking authentication...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;