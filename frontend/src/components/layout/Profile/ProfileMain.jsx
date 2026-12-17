import React, { useEffect, useState } from 'react';
import ProfileInfo from '../Profile/ProfileInfo';
import ProfileOrders from '../Profile/ProfileOrders';
import ProfileEdit from '../Profile/ProfileEdit';
import Container from '../../common/Container';

import { User, Package, Settings, LogOut, Edit2 } from 'lucide-react';



function ProfileMain({ user }) {
    const [activeTab, setActiveTab] = useState('info');

    const tabs = [
        { id: 'info', label: 'Профиль', icon: User },
        { id: 'orders', label: 'Заказы', icon: Package },
        { id: 'edit', label: 'Редактировать', icon: Edit2 },
    ];

    const initial = (user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase();

    return (
        <div className="min-h-dvh bg-watch-bg pt-14 md:pt-16">
            <Container className="py-8 md:py-12">
                {/* Шапка профиля */}
                <div className="relative overflow-hidden rounded-2xl bg-watch-primary p-6 md:p-8 mb-8 shadow-lg">
                    {/* Декоративный янтарный градиент */}
                    <div
                        className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-watch-accent/20 blur-3xl pointer-events-none"
                        aria-hidden="true"
                    />

                    <div className="relative flex items-center gap-4 md:gap-6">
                        {/* Аватар */}
                        <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-watch-accent text-watch-primary flex items-center justify-center font-serif text-xl md:text-2xl font-bold flex-shrink-0 shadow-md">
                            {initial}
                        </div>

                        <div className="min-w-0">
                            <p className="text-watch-text-light text-xs md:text-sm uppercase tracking-widest mb-1">
                                Личный кабинет
                            </p>
                            <h1 className="font-serif text-2xl md:text-3xl font-bold text-white truncate">
                                {user?.username || 'Пользователь'}
                            </h1>
                            <p className="text-watch-text-light text-sm md:text-base truncate">
                                {user?.email}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Табы */}
                <div className="flex gap-1 border-b border-watch-border mb-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 md:px-5 py-3 text-sm md:text-base font-medium whitespace-nowrap transition relative ${
                                    isActive
                                        ? 'text-watch-primary'
                                        : 'text-watch-text-muted hover:text-watch-primary'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                                {isActive && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-watch-accent" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Контент */}
                <div>
                    {activeTab === 'info' && <ProfileInfo user={user} />}
                    {activeTab === 'orders' && <ProfileOrders />}
                    {activeTab === 'edit' && <ProfileEdit user={user} />}
                </div>
            </Container>
        </div>
    );
}

export default ProfileMain;