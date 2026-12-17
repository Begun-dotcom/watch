import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
    PlusIcon,
    PencilIcon,
    TrashIcon,
    EyeIcon,
    XMarkIcon,
    CheckIcon
} from '@heroicons/react/24/outline';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../../api/admin';
import { watchApi } from '../../../api/watches';
import WatchCardAdmin from '../../watch/WatchCardAdmin';

function AdminProduct() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(15);
    const [activeTab, setActiveTab] = useState('watches');
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        model: '',
        price: '',
        brand_id: '',
        style_id: '',
        country_id: '',
        mechanism_id: '',
        gender_id: '',
        diameter: '',
        image_file: '',
        water_resistance: '',
        image_url: '',
        description: '',
        stock: 0,
        is_top: false,
        is_active: true,
    });
    const tabNames = {
        watches: 'часы',
        brands: 'бренд',
        styles: 'стиль',
        countries: 'страну',
        mechanisms: 'механизм',
        genders: 'пол',
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [page]);

    const {
        data = { items: [], total: 0, page: 1, pages: 1, has_more: false },
        isLoading: isLoadingWatches,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ['admin-watches', page, limit],
        queryFn: async () => {
            const response = await adminApi.getProducts(page, limit);
            return response;
        },
        staleTime: 2 * 60 * 1000,
        retry: false,
    });

    const watches = data.items || [];
    const total = data.total || 0;
    const totalPages = data.pages || 1;
    const hasMore = data.has_more || false;

    const handleNextPage = () => {
        if (hasMore) setPage(prev => prev + 1);
    };

    const handlePrevPage = () => {
        if (page > 1) setPage(prev => prev - 1);
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const { data: brands = [], isLoading: isLoadingBrands } = useQuery({
        queryKey: ['admin-brands'],
        queryFn: async () => {
            const response = await watchApi.getBrands();
            return response || [];
        }
    });

    const { data: styles = [], isLoading: isLoadingStyles } = useQuery({
        queryKey: ['admin-styles'],
        queryFn: async () => {
            const response = await watchApi.getStyles();
            return response || [];
        }
    });

    const { data: countries = [], isLoading: isLoadingCountries } = useQuery({
        queryKey: ['admin-countries'],
        queryFn: async () => {
            const response = await watchApi.getCountry();
            return response || [];
        }
    });

    const { data: mechanisms = [], isLoading: isLoadingMechanisms } = useQuery({
        queryKey: ['admin-mechanisms'],
        queryFn: async () => {
            const response = await watchApi.getMechanisms();
            return response || [];
        }
    });

    const { data: genders = [], isLoading: isLoadingGenders } = useQuery({
        queryKey: ['admin-genders'],
        queryFn: async () => {
            const response = await watchApi.getGenders();
            return response || [];
        }
    });

    const tabData = {
        watches: { data: watches, isLoading: isLoadingWatches, title: 'Часы' },
        brands: { data: brands, isLoading: isLoadingBrands, title: 'Бренды' },
        styles: { data: styles, isLoading: isLoadingStyles, title: 'Стили' },
        countries: { data: countries, isLoading: isLoadingCountries, title: 'Страны' },
        mechanisms: { data: mechanisms, isLoading: isLoadingMechanisms, title: 'Механизмы' },
        genders: { data: genders, isLoading: isLoadingGenders, title: 'Пол' },
    };

    const createMutation = useMutation({
        mutationFn: async (data) => {
            const endpoints = {
                watches: '/admin/watches',
                brands: '/admin/brands',
                styles: '/admin/styles',
                countries: '/admin/countries',
                mechanisms: '/admin/mechanisms',
                genders: '/admin/genders',
            };
            const url = endpoints[activeTab] || '/admin/watches';
            if (activeTab === 'watches') {
                const formData = new FormData();
                const { image_file, ...restData } = data;
                formData.append('data', JSON.stringify(restData));
                if (image_file) {
                    formData.append('image', image_file);
                }
                const response = await adminApi.createProduct(url, formData);
                return response;
            }
            const response = await adminApi.createProductParams(url, data);
            return response;
        },
        onSuccess: (data) => {
            console.log("Товар добавлен успешно")
            alert(`✅ ${tabNames[activeTab]} добавлены(а)!`, {
                position: "top-right",
                autoClose: 3000,
            });
            queryClient.invalidateQueries([`admin-${activeTab}`]);
            setShowModal(false);
            resetForm();
        },
        onError: (error) => {
            console.error('Ошибка:', error);
            alert(`❌ Ошибка: ${error.response?.data?.detail || error.message}`);
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            const endpoints = {
                watches: '/admin/watches',
                brands: '/admin/brands',
                styles: '/admin/styles',
                countries: '/admin/countries',
                mechanisms: '/admin/mechanisms',
                genders: '/admin/genders',
            };
            const url = `${endpoints[activeTab]}/${id}`;
            if (activeTab === 'watches') {
                const formData = new FormData();
                const { image_file, ...restData } = data;
                formData.append('data', JSON.stringify(restData));
                if (image_file) {
                    formData.append('image', image_file);
                }
                const response = await adminApi.updateProduct(url, formData);
                return { id, tab: activeTab, data: response };
            }
            const response = await adminApi.updateProductParams(url, data);
            return { id, tab: activeTab, data: response };
        },
        onSuccess: (data) => {
            console.log("Товар обновлен успешно")
            alert(`✅ ${tabNames[data.tab]} с ID ${data.id} обновлен(а)!`, {
                position: "top-right",
                autoClose: 3000,
            });
            queryClient.refetchQueries({
                queryKey: [`admin-${data.tab}`],
            });
            setShowModal(false);
            resetForm();
        },
        onError: (error) => {
            console.error('Ошибка:', error);
            toast.error(`❌ Ошибка: ${error.response?.data?.detail || error.message}`);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id) => {
            const endpoints = {
                watches: '/admin/watches',
                brands: '/admin/brands',
                styles: '/admin/styles',
                countries: '/admin/countries',
                mechanisms: '/admin/mechanisms',
                genders: '/admin/genders',
            };
            const url = `${endpoints[activeTab]}/${id}`;
            const response = await adminApi.deleteProduct(url);
            return { id, tab: activeTab, data: response };
        },
        onSuccess: (data) => {
            console.log("Данные успешно удалены:", data)
            alert(`✅ ${tabNames[data.tab]} с ID ${data.id} удалён(а)!`, {
                position: "top-right",
                autoClose: 3000,
            });
            queryClient.refetchQueries({
                queryKey: [`admin-${data.tab}`],
            });
            if (watches.length === 1 && page > 1) {
                setPage(page - 1);
            }
        },
        onError: (error) => {
            toast.error(`❌ Ошибка: ${error.response?.data?.detail || error.message}`, {
                position: "top-right",
                autoClose: 4000,
            });
        },
    });

    const resetForm = () => {
        if (formData.image_preview) {
            URL.revokeObjectURL(formData.image_preview);
        }
        setFormData({
            model: '',
            price: '',
            brand_id: '',
            style_id: '',
            country_id: '',
            mechanism_id: '',
            gender_id: '',
            case_material: '',
            diameter: '',
            water_resistance: '',
            image_url: '',
            image_file: null,
            image_preview: null,
            description: '',
            stock: 0,
            is_top: false,
            is_active: true,
            name: '',
        });
        setEditingItem(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (activeTab === 'watches') {
            const data = {
                model: formData.model,
                price: parseFloat(formData.price),
                brand_id: parseInt(formData.brand_id) || null,
                style_id: parseInt(formData.style_id) || null,
                country_id: parseInt(formData.country_id) || null,
                mechanism_id: parseInt(formData.mechanism_id) || null,
                gender_id: parseInt(formData.gender_id) || null,
                diameter: parseInt(formData.diameter) || null,
                water_resistance: parseInt(formData.water_resistance) || null,
                image_file: formData.image_file,
                image_url: formData.image_url,
                description: formData.description,
                stock: parseInt(formData.stock) || 0,
                is_top: formData.is_top,
                is_active: formData.is_active,
            };
            if (editingItem) {
                updateMutation.mutate({ id: editingItem.id, data });
            } else {
                createMutation.mutate(data);
            }
        } else {
            const data = {
                name: formData.name,
                description: formData.description || '',
                is_active: true,
            };
            if (editingItem) {
                updateMutation.mutate({ id: editingItem.id, data });
            } else {
                createMutation.mutate(data);
            }
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name || '',
            model: item.model || '',
            brand: item.brand || '',
            style: item.style || '',
            country: item.country || '',
            gender: item.gender || '',
            mechanism: item.mechanism || '',
            price: item.price || '',
            brand_id: item.brand_id || '',
            style_id: item.style_id || '',
            country_id: item.country_id || '',
            mechanism_id: item.mechanism_id || '',
            gender_id: item.gender_id || '',
            diameter: item.diameter || '',
            water_resistance: item.water_resistance || '',
            image_url: item.image_url || '',
            description: item.description || '',
            stock: item.stock || 0,
            is_top: item.is_top || false,
            is_active: item.is_active !== false,
        });
        setShowModal(true);
    };

    const handleEditParams = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name || '',
            description: item.description || '',
        });
        setShowModal(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Удалить этот товар?')) {
            deleteMutation.mutate(id);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        if (type === 'file' && files) {
            const file = files[0];
            if (file) {
                setFormData({
                    ...formData,
                    image_file: file,
                    image_preview: URL.createObjectURL(file)
                });
            }
            return;
        }
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const renderTable = () => {
        const currentData = tabData[activeTab];
        if (!currentData) return null;
        const { data, isLoading, title } = currentData;

        if (isLoading) {
            return (
                <div className="bg-watch-surface rounded-xl shadow p-8 text-center border border-watch-border">
                    <div className="w-10 h-10 border-4 border-watch-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-watch-text-muted">Загрузка {title.toLowerCase()}...</p>
                </div>
            );
        }

        if (data.length === 0) {
            return (
                <div className="bg-watch-surface rounded-xl shadow p-8 text-center text-watch-text-muted border border-watch-border">
                    Нет {title.toLowerCase()}
                </div>
            );
        }

        if (activeTab === 'watches') {
            return (
                <div className="bg-watch-surface rounded-xl shadow overflow-hidden border border-watch-border">
                    {watches.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-watch-text-muted">Товары пока не добавлены</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                            {watches.map((watch) => (
                                <WatchCardAdmin
                                    key={watch.id}
                                    watch={watch}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    isAdmin={true}
                                />
                            ))}
                        </div>
                    )}
                    <div className="flex items-center justify-between mt-6">
                        <div className="text-sm text-watch-text-muted">
                            Всего: {total} товаров
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handlePrevPage}
                                disabled={page === 1}
                                className="px-3 py-1.5 border border-watch-border rounded-lg hover:bg-watch-bg-alt transition disabled:opacity-50 disabled:cursor-not-allowed text-watch-primary"
                            >
                                ← Назад
                            </button>
                            <span className="px-3 py-1.5 text-sm text-watch-text-muted">
                                {page} / {totalPages || 1}
                            </span>
                            <button
                                onClick={handleNextPage}
                                disabled={!hasMore}
                                className="px-3 py-1.5 border border-watch-border rounded-lg hover:bg-watch-bg-alt transition disabled:opacity-50 disabled:cursor-not-allowed text-watch-primary"
                            >
                                Вперед →
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-watch-text-muted">Показать:</label>
                            <select
                                value={limit}
                                onChange={(e) => {
                                    setLimit(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="px-2 py-1 border border-watch-border rounded-lg text-sm text-watch-primary bg-watch-surface"
                            >
                                <option value={15}>15</option>
                                <option value={30}>30</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-watch-surface rounded-xl shadow overflow-hidden border border-watch-border">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-watch-bg-alt border-b border-watch-border">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-watch-text-muted">ID</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-watch-text-muted">Название</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-watch-text-muted">Описание</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-watch-text-muted">Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item) => (
                                <tr key={item.id} className="border-b border-watch-border hover:bg-watch-bg-alt transition">
                                    <td className="px-4 py-3 text-sm text-watch-text-muted">{item.id}</td>
                                    <td className="px-4 py-3 text-sm font-medium text-watch-primary">{item.name}</td>
                                    <td className="px-4 py-3 text-sm text-watch-text-muted">{item.description || '-'}</td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => handleEditParams(item)}
                                                className="p-1.5 text-watch-primary hover:bg-watch-bg-alt rounded-lg transition"
                                            >
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-1.5 text-watch-danger hover:bg-red-50 rounded-lg transition"
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-watch-bg py-0">
            <div className="mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <button
                        onClick={() => {
                            setShowModal(true);
                            setEditingItem(null);
                            setFormData('')
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-watch-accent text-watch-primary rounded-lg hover:bg-watch-accent-hover transition font-semibold"
                    >
                        <PlusIcon className="w-5 h-5" />
                        Добавить {tabNames[activeTab] || activeTab}
                    </button>
                </div>

                <div className="flex gap-2 mb-6">
                    {['watches', 'brands', 'styles', 'countries', 'mechanisms', 'genders'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                                activeTab === tab
                                    ? 'bg-watch-primary text-white'
                                    : 'bg-watch-surface text-watch-text-muted hover:bg-watch-bg-alt border border-watch-border'
                            }`}
                        >
                            {tab === 'watches' && 'Часы'}
                            {tab === 'brands' && 'Бренды'}
                            {tab === 'styles' && 'Стили'}
                            {tab === 'countries' && 'Страны'}
                            {tab === 'mechanisms' && 'Механизмы'}
                            {tab === 'genders' && 'Пол'}
                        </button>
                    ))}
                </div>

                {renderTable()}

                {showModal && (
                    <div className="fixed inset-0 bg-watch-dark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-watch-surface rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-watch-border">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="font-serif text-xl font-bold text-watch-primary">
                                    {editingItem
                                        ? `Редактировать ${tabNames[activeTab]}`
                                        : `Добавить ${tabNames[activeTab]}`
                                    }
                                </h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 hover:bg-watch-bg-alt rounded-full transition text-watch-text-muted"
                                >
                                    <XMarkIcon className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {activeTab === 'watches' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Модель *</label>
                                            <input type="text" name="model" value={formData.model} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Цена *</label>
                                            <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none" required />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Бренд</label>
                                            <select name="brand_id" value={formData.brand_id} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" required>
                                                <option value="">{formData.brand ? formData.brand : "Выберите бренд"}</option>
                                                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Стиль</label>
                                            <select name="style_id" value={formData.style_id} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" required>
                                                <option value="">{formData.style ? formData.style : "Выберите стиль"}</option>
                                                {styles.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Страна</label>
                                            <select name="country_id" value={formData.country_id} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" required>
                                                <option value="">{formData.country ? formData.country : "Выберите страну"}</option>
                                                {countries.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Механизм</label>
                                            <select name="mechanism_id" value={formData.mechanism_id} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" required>
                                                <option value="">{formData.mechanism ? formData.mechanism : "Выберите механизм"}</option>
                                                {mechanisms.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Пол</label>
                                            <select name="gender_id" value={formData.gender_id} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" required>
                                                <option value="">{formData.gender ? formData.gender : "Выберите пол"}</option>
                                                {genders.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Диаметр (мм)</label>
                                            <input type="number" name="diameter" value={formData.diameter} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Водозащита (м)</label>
                                            <input type="number" name="water_resistance" value={formData.water_resistance} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Сток</label>
                                            <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Фото товара</label>
                                            <div className="flex items-center gap-4">
                                                <input type="file" name="image_file" accept="image/*" onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        setFormData({ ...formData, image_file: file, image_preview: URL.createObjectURL(file) });
                                                    }
                                                }} className="block w-full text-sm text-watch-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-watch-bg-alt file:text-watch-primary hover:file:bg-watch-border" />
                                                {formData.image_preview && (
                                                    <div className="relative w-16 h-16 flex-shrink-0">
                                                        <img src={formData.image_preview} alt="Превью" className="w-full h-full object-cover rounded-lg border border-watch-border" />
                                                        <button type="button" onClick={() => {
                                                            setFormData({ ...formData, image_file: null, image_preview: null });
                                                        }} className="absolute -top-2 -right-2 w-5 h-5 bg-watch-danger text-white rounded-full flex items-center justify-center text-xs hover:opacity-90">×</button>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-xs text-watch-text-muted mt-1">Поддерживаются JPG, PNG, WEBP. Максимальный размер 5MB</p>
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Описание</label>
                                            <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent resize-none" />
                                        </div>
                                        <div className="col-span-2 flex items-center gap-4">
                                            <label className="flex items-center gap-2 text-watch-primary">
                                                <input type="checkbox" name="is_top" checked={formData.is_top} onChange={handleChange} className="w-4 h-4 accent-watch-accent" />
                                                Хит продаж
                                            </label>
                                            <label className="flex items-center gap-2 text-watch-primary">
                                                <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange} className="w-4 h-4 accent-watch-accent" />
                                                Активен
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {activeTab !== 'watches' && (
                                    <div>
                                        <label className="block text-sm font-medium text-watch-primary mb-1">Название {tabNames[activeTab]}</label>
                                        <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none" placeholder={`Введите название ${tabNames[activeTab]}`} required />
                                        <div className="mt-4">
                                            <label className="block text-sm font-medium text-watch-primary mb-1">Описание (опционально)</label>
                                            <textarea name="description" value={formData.description || ''} onChange={handleChange} rows="2" className="w-full px-3 py-2 border border-watch-border rounded-lg bg-watch-surface text-watch-primary focus:ring-2 focus:ring-watch-accent resize-none" placeholder="Краткое описание" />
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-3 pt-4 border-t border-watch-border">
                                    <button type="submit" className="flex-1 px-4 py-2 bg-watch-accent text-watch-primary font-semibold rounded-lg hover:bg-watch-accent-hover transition disabled:opacity-50" disabled={createMutation.isPending || updateMutation.isPending}>
                                        {createMutation.isPending || updateMutation.isPending ? 'Сохранение...' : 'Сохранить'}
                                    </button>
                                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-watch-border text-watch-primary rounded-lg hover:bg-watch-bg-alt transition">
                                        Отмена
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminProduct;