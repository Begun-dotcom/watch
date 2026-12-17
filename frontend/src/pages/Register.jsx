import React, {useState } from 'react';
import RegisterForm from '../components/layout/Register/RegisterForm'
import Footer from '../components/common/Footer'


const Register = () => {
    return (
        <div>
            <main>
                 <RegisterForm/>
            </main>
            <footer>
                <Footer/>
            </footer>
        </div>
    );
};

export default Register;