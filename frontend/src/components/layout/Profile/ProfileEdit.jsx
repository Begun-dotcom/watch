import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { authAPI } from '../../../api/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const ProfileEdit = ({ user}) => {
    /* const dispatch = useDispatch(); */
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        name: user.user?.name || '',
        email: user.user?.email || '',
       
    });
    const [isSaved, setIsSaved] = useState(false);

    

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const updateMutation = useMutation({
        mutationFn: async ({ data }) => {
            const response = await authAPI.updateProfile(data);
            return response;
            
        },
        onSuccess: (data) => {
            
            alert(`✅ Данные обновлены!`);
            
            console.log("✅ Пользователь обновлён");

            // ✅ 1. Обновляем кэш
            console.log("in edit", data)
            queryClient.setQueryData(['user'], data?.user);

            setIsSaved(true);

            },

        onError: (error) => {
            console.error('Ошибка:', error);
            alert(`❌ Ошибка: ${error.response?.data?.detail || error.message}`);
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            name: formData.name,
            
        };
        updateMutation.mutate({data});
        setIsSaved(true);

        setTimeout(() => setIsSaved(false), 3000);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Редактировать профиль</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Имя
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        disabled
                    />
                    <p className="text-xs text-gray-400 mt-1">Email нельзя изменить</p>
                </div>
                
                <div>
                    
                </div>
                
                <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                    Сохранить изменения
                </button>
                
                {isSaved && (
                    <p className="text-green-600 text-sm">✅ Профиль обновлён!</p>
                )}
            </form>
        </div>
    );
};

export default ProfileEdit;