import React, { useEffect, useState } from 'react';
import  Auth  from '../components/layout/Auth/Auth'
import Loader from '../components/ui/Loader';
import Input from '../components/layout/Login/Input'
import Footer from '../components/common/Footer'


const Login = () => {
    const { isAuthenticated, user, loading, login} = Auth();

    if (loading) {
        return <Loader />;
    }
    
    return (
        <div>
            <main>
                 <Input isAuthenticated={isAuthenticated} user={user} login={login}/>
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
    );
};

export default Login;