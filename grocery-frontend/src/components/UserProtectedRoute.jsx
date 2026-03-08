import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const UserProtectedRoute = () => {
    const isUserAuthenticated = localStorage.getItem('isUserAuthenticated') === 'true';
    const userToken = localStorage.getItem('userToken');

    if (!isUserAuthenticated || !userToken) {
        // Redirect to user login if not authenticated
        return <Navigate to="/user-login" replace />;
    }

    return <Outlet />;
};

export default UserProtectedRoute;
