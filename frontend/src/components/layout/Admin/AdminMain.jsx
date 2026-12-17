import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Users, Settings, LogOut, Menu, X } from 'lucide-react';
import Container from '../../common/Container'
import AdminProduct from '../Admin/AdminProduct'
import Orders from '../Admin/Orders'

const MENU = [
    { id: 'orders', label: 'Заказы', icon: Package },
    { id: 'products', label: 'Товары', icon: LayoutDashboard },
    /* { id: 'users', label: 'Пользователи', icon: Users },
    { id: 'settings', label: 'Настройки', icon: Settings }, */
];

function AdminMain({ user }) {
    const [active, setActive] = useState('orders');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="pt-14 md:pt-16 min-h-dvh bg-watch-bg flex">
            {/* Сайдбар */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-watch-primary text-white flex flex-col transition-transform ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="p-5 border-b border-watch-border-dark">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="text-2xl">⌚</span>
                        <span className="font-serif text-lg font-bold">LuxeWatch</span>
                    </Link>
                    <p className="text-xs text-watch-text-light mt-1 uppercase tracking-widest">Админ-панель</p>
                </div>

                <nav className="flex-1 p-3 space-y-1">
                    {MENU.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => { setActive(id); setSidebarOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                                active === id
                                    ? 'bg-watch-accent text-watch-primary'
                                    : 'text-watch-text-light hover:bg-watch-primary-light hover:text-white'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                        </button>
                    ))}
                </nav>

            </aside>

            {/* Оверлей на мобильном */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-watch-dark/60 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Контент */}
            <div className="flex-1 min-w-0">
                <header className="lg:hidden flex items-center justify-between p-4 bg-watch-surface border-b border-watch-border">
                    <button onClick={() => setSidebarOpen(true)} className="p-2 text-watch-primary">
                        <Menu className="w-5 h-5" />
                    </button>
                    <span className="font-serif font-bold text-watch-primary">Админ</span>
                </header>

                <Container className="py-6 md:py-8">
                    {active === 'orders' && <Orders />}
                    {active === 'products' && <AdminProduct />}
                    {/* {active === 'users' && <UsersList />}
                    {active === 'settings' && <SettingsPanel />} */}
                </Container>
            </div>
        </div>
    );
}

export default AdminMain;