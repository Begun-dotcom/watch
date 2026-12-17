import React, { useState, useEffect } from 'react';
import CartDrawer from '../components/layout/Home/CartDrawer'
import NavBar from '../components/common/NavBar'
import ProfileMain from '../components/layout/Profile/ProfileMain'
import Footer from '../components/common/Footer'


const Profile = ({ user, isAuthenticated, logout}) => {
    

    return (
        <div>
            <header>
                <NavBar isAuthenticated={isAuthenticated} user={user} onLogout={logout}/>
            </header>
            <main>
                <CartDrawer isAuthenticated={isAuthenticated}/>
                <ProfileMain user={user} />
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
        
    );
};

export default Profile;