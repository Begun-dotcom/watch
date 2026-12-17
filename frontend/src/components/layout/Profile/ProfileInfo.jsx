import React from 'react';
import { Calendar, Mail, User } from 'lucide-react';

const ProfileInfo = ({ user }) => {
    if (!user) {
        return <p className="text-gray-500">Пользователь не найден</p>;
    }

    return (
        <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Информация о профиле</h2>
            
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                        <p className="text-sm text-gray-500">Имя</p>
                        <p className="font-medium">{user?.username || user?.name || 'Не указано'}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{user?.email}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                        <p className="text-sm text-gray-500">Дата регистрации</p>
                        <p className="font-medium">{user.user?.created || 'Не указано'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileInfo;