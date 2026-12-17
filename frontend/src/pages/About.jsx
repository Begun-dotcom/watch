import React, { useEffect, useState } from 'react';


import CartDrawer from '../components/layout/Home/CartDrawer'
import  FirstAuth  from '../components/layout/Auth/FirstAuth'

import Loader from '../components/ui/Loader';
import NavBar from '../components/common/NavBar'
import Footer from '../components/common/Footer'
import AboutMain from '../components/layout/About/AboutMain';


const About = () => {
    const { isAuthenticated, user, loading, logout } = FirstAuth();
    if (loading) {
        return <Loader />;
    }
    
    return (
        <div>
            <header>
                <NavBar isAuthenticated={isAuthenticated} user={user} onLogout={logout} />
            </header>
            <main>
                <CartDrawer isAuthenticated={isAuthenticated}/>
                 <AboutMain/>
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
    );
};

export default About;