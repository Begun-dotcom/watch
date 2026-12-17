import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCartIcon, HeartIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Link } from 'react-router-dom';

const WatchCardAdmin = ({ 
    watch, 
    onEdit, 
    onDelete, 
    isAdmin = true 
}) => {
    // Обработка клика по кнопке "Удалить"
    const handleDelete = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.confirm(`Удалить часы "${watch.brand?.name} ${watch.model}"?`)) {
            onDelete?.(watch.id);
        }
    };

    // Обработка клика по кнопке "Редактировать"
    const handleEdit = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onEdit?.(watch);
    };

    // Обработка добавления в корзину
    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onAddToCart?.(watch);
    };
    console.log(watch)

    return (
    <motion.div
        whileHover={{ y: -8 }}
        className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 h-full flex flex-col"
    >
        {/* Изображение */}
        <div className="relative h-56 overflow-hidden bg-gray-100 flex-shrink-0">
            <img
                src={watch.image_url || 'https://via.placeholder.com/400x300?text=Watch'}
                alt={`Фото отсутсвует`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            
            {/* Badges */}
            {watch.stock < 5 && watch.stock > 0 && (
                <div className="absolute top-3 left-3 bg-orange-500 text-white px-2 py-1 rounded-lg text-xs font-semibold z-10">
                    Последние {watch.stock}
                </div>
            )}
            {watch.stock === 0 && (
                <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-semibold z-10">
                    Нет в наличии
                </div>
            )}
            {watch.is_top && (
                <div className="absolute top-3 right-3 bg-yellow-400 text-gray-900 px-2 py-1 rounded-lg text-xs font-semibold z-10">
                    ⭐ Хит
                </div>
            )}
            
            {/* Admin Actions */}
            {isAdmin && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
                    <button
                        onClick={handleEdit}
                        className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-all hover:scale-110 shadow-lg"
                        title="Редактировать"
                    >
                        <PencilIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all hover:scale-110 shadow-lg"
                        title="Удалить"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                    
                </div>
            )}
        </div>
        
        {/* Информация */}
        <div className="p-4 flex flex-col flex-grow">
            {/* Модель и цена */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base text-gray-800 truncate">
                        {watch.model || 'Без модели'}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                        {watch.brand || 'Бренд не указан'}
                    </p>
                </div>
                <div className="flex flex-col items-end ml-2 flex-shrink-0">
                    <span className="text-xl font-bold text-blue-600">
                        {watch.price?.toLocaleString()} ₽
                    </span>
                    {watch.diameter && (
                        <span className="text-xs text-gray-400">{watch.diameter}мм</span>
                    )}
                </div>
            </div>
            
            {/* Таблица характеристик */}
            <div className="space-y-1.5 text-sm">
                
                <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                    <span className="text-gray-500">Пол</span>
                    <span className="font-medium text-gray-800">
                        {watch.gender?.name || watch.gender || '—'}
                    </span>
                </div>
                
                {/* Механизм */}
                <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                    <span className="text-gray-500">Механизм</span>
                    <span className="font-medium text-gray-800">
                        {watch.mechanism}
                        
                    </span>
                </div>
                
                {/* Страна */}
                <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                    <span className="text-gray-500">Страна</span>
                    <span className="font-medium text-gray-800">
                        {watch.country?.name || watch.country || '—'}
                    </span>
                </div>
                
                {/* Стиль */}
                <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                    <span className="text-gray-500">Стиль</span>
                    <span className="font-medium text-gray-800">
                        {watch.style?.name || watch.style || '—'}
                    </span>
                </div>
            </div>
            
            {/* Теги */}
            <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-gray-100">
                <span className={`text-xs px-2 py-0.5 rounded whitespace-nowrap ${
                    watch.is_active 
                        ? 'bg-green-50 text-green-600' 
                        : 'bg-red-50 text-red-600'
                }`}>
                    {watch.is_active ? '✅ Активен' : '❌ Неактивен'}
                </span>
                {watch.water_resistance && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded whitespace-nowrap">
                        💧 {watch.water_resistance}м
                    </span>
                )}
                {watch.stock > 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded whitespace-nowrap ${
                        watch.stock < 5 ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                        📦 {watch.stock} шт.
                    </span>
                )}
            </div>
        </div>
    </motion.div>
);
};

export default WatchCardAdmin;