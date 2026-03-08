import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    // Check if a valid auth token or admin record exists in local storage
    const token = localStorage.getItem('token');
    const adminUser = localStorage.getItem('adminUser');

    // In a full production app, you would also decode/verify the JWT expiration here.
    const isAuthenticated = token || adminUser;

    if (!isAuthenticated) {
        // Redirect to login if not authenticated
        return <Navigate to="/login" replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;
