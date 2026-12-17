import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import UseAuth from './Auth';

const ProtectedRoute = ({ children, requiredRole = null }) => {
    const { isAuthenticated, user, loading, logout } = UseAuth();
    const location = useLocation();
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    console.log("ffffffffffffffffffffffffffffffffffffff",user)

    // ✅ Проверка роли
    if (requiredRole && user.role !== requiredRole) {
        if (requiredRole === 'admin') {
            return <Navigate to="/profile" replace />;
        }
        if (requiredRole === 'user' && user.role === 'admin') {
            return <Navigate to="/admin" replace />;
        }
        console.log("qqqq",user)
        return <Navigate to="/" replace />;
    }

    // ✅ Передаём user и isAuthenticated в children
    return React.cloneElement(children, { 
        user, 
        isAuthenticated,
        logout  
    });
};

export default ProtectedRoute;

