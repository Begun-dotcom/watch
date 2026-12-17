import React, { useEffect, useState } from 'react';
import NavBar from '../components/common/NavBar'
import Footer from '../components/common/Footer'
import AdminMain from '../components/layout/Admin/AdminMain'
import CartDrawer from '../components/layout/Home/CartDrawer'

const AdminPanel = ({ user, isAuthenticated, logout}) => {
    
    
    return (

        <div>
            <header>
                <NavBar isAuthenticated={isAuthenticated} user={user} onLogout={logout} />
            </header>
            <main>
                {/* <CartDrawer isAuthenticated={isAuthenticated}/> */}
                <AdminMain user={user}/> 
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
        
    );
};

export default AdminPanel;