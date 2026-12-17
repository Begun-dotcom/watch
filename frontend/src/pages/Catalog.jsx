import React, { useState, useEffect } from 'react';
import  Auth  from '../components/layout/Auth/Auth'
import Loader from '../components/ui/Loader';
import NavBar from '../components/common/NavBar'
import CatalogMain from '../components/layout/Catalog/CatalogMain'
import Footer from '../components/common/Footer'
import CartDrawer from '../components/layout/Home/CartDrawer'


const Catalog = () => {
    const { isAuthenticated, user, loading, logout} = Auth();

    if (loading) {
        return <Loader />;
    }

    return (
        <div>
            <header>
                <NavBar isAuthenticated={isAuthenticated} user={user} onLogout={logout}/>
            </header>
            <main>
                <CartDrawer isAuthenticated={isAuthenticated}/>
                <CatalogMain isAuthenticated={isAuthenticated}/>
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
        
    );
};

export default Catalog;