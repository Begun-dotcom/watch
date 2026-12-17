import React, { useEffect, useState } from 'react';

import HeroSection from '../components/layout/Home/HeroSection';
import Advantages from '../components/layout/Home/Advantages';

import  FirstAuth  from '../components/layout/Auth/FirstAuth'

import Loader from '../components/ui/Loader';
import NavBar from '../components/common/NavBar'
import Footer from '../components/common/Footer'
import Category from '../components/layout/Home/Category';

import News from '../components/layout/Home/News';
import Sale from '../components/layout/Home/Sale';
import HitsNews from '../components/layout/Home/HitsNew'
import CartDrawer from '../components/layout/Home/CartDrawer'

const Home = () => {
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
                 <HeroSection />
                 <Category/>
                 <HitsNews isAuthenticated={isAuthenticated}/>
                 <Advantages />
                 <News isAuthenticated={isAuthenticated}/>
                 <Sale/>
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
    );
};

export default Home;