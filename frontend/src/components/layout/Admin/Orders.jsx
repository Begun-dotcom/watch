import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../../api/admin';
import OrderDetailsModal from '../../layout/Admin/OrderDetailsModal';
import OrderDetailCancel from '../../layout/Admin/OrderDetailCancel';


const STATUS_FILTERS = [
    { id: 'all', label: 'Все', value: null },
    { id: 'new', label: 'Новые', value: 'new' },
    { id: 'processing', label: 'В работе', value: 'processing' },
    { id: 'ready', label: 'Готово', value: 'ready' },
    { id: 'shipped', label: 'Отправлено', value: 'shipped' },
    { id: 'delivered', label: 'Доставлено', value: 'delivered' },
    { id: 'cancelled', label: 'Отменены', value: 'cancelled' },
];

function Orders() {
    const [activeStatus, setActiveStatus] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    const { data: orders = [], isLoading, isError, error, refetch } = useQuery({
        queryKey: ['admin-orders', activeStatus],
        queryFn: async () => {
            const filter = STATUS_FILTERS.find((f) => f.id === activeStatus);
            const params = filter?.value ? { status_order: filter.value } : {};
            return await adminApi.getOrders(params);
        },
    });

    const { data: stats = {}, isLoading: statsLoading, isError: statsError } = useQuery({
        queryKey: ['admin-orders-stats'],
        queryFn: async () => await adminApi.getOrdersStats(),
    });

    const getStatusBadge = (status) => {
        const map = {
            new: 'bg-watch-warning/10 text-watch-warning',
            processing: 'bg-watch-primary/10 text-watch-primary',
            ready: 'bg-watch-success/10 text-watch-success',
            shipped: 'bg-watch-primary/10 text-watch-primary',
            delivered: 'bg-watch-success/10 text-watch-success',
            cancelled: 'bg-watch-danger/10 text-watch-danger',
        };
        const labels = {
            new: 'Новый',
            processing: 'В работе',
            ready: 'Готов',
            shipped: 'Отправлено',
            delivered: 'Доставлено',
            cancelled: 'Отменён',
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${map[status] || 'bg-watch-bg-alt text-watch-text-muted'}`}>
                {labels[status] || status}
            </span>
        );
    };

    const getStatusPay = (status) => {
        switch (status) {
            case 'pending': return 'Ожидает оплаты';
            case 'paid': return 'Оплачено';
            case 'failed': return 'Ошибка оплаты';
            case 'refunded': return 'Возврат';
            default: return 'Неизвестно';
        }
    };

    const formatDate = (value) => {
        if (!value) return '—';
        const d = new Date(value);
        return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('ru-RU');
    };

    return (
        <div>
            {/* Заголовок */}
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <h2 className="font-serif text-xl md:text-2xl font-bold text-watch-primary">
                    Управление заказами
                </h2>
                <button className="px-4 py-2 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary text-sm font-semibold rounded-xl transition">
                    Экспорт отчёта
                </button>
            </div>

            {/* Табы */}
            <div className="flex gap-2 mb-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STATUS_FILTERS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveStatus(tab.id)}
                        className={`px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                            activeStatus === tab.id
                                ? 'bg-watch-primary text-white shadow-sm'
                                : 'bg-watch-surface text-watch-text-muted hover:bg-watch-bg-alt border border-watch-border'
                        }`}
                    >
                        {tab.label}
                        {!statsLoading && !statsError && stats[tab.id] !== undefined && (
                            <span
                                className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                                    activeStatus === tab.id
                                        ? 'bg-white/20 text-white'
                                        : 'bg-watch-bg-alt text-watch-primary'
                                }`}
                            >
                                {stats[tab.id] || 0}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Состояния */}
            {isLoading ? (
                <div className="flex items-center justify-center min-h-[300px]">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
                        <p className="text-sm text-watch-text-muted">Загрузка заказов...</p>
                    </div>
                </div>
            ) : isError ? (
                <div className="text-center py-12 bg-watch-surface rounded-xl border border-watch-border">
                    <p className="text-watch-danger mb-4">
                        Не удалось загрузить заказы: {error?.response?.data?.detail || error?.message || 'Неизвестная ошибка'}
                    </p>
                    <button
                        onClick={() => refetch()}
                        className="px-4 py-2 bg-watch-primary hover:bg-watch-primary-light text-white text-sm rounded-lg transition"
                    >
                        Повторить
                    </button>
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-12 bg-watch-surface rounded-xl border border-watch-border">
                    <p className="text-watch-text-muted">Заказов не найдено</p>
                </div>
            ) : (
                <div className="overflow-x-auto bg-watch-surface rounded-xl border border-watch-border shadow-sm">
                    <table className="w-full">
                        <thead className="bg-watch-bg-alt border-b border-watch-border">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">№</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Дата</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Клиент</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Авторизация</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Сумма</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Статус</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Оплата</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-watch-text-muted uppercase tracking-wider">Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id} className="border-b border-watch-border last:border-0 hover:bg-watch-bg-alt/50 transition">
                                    <td className="px-4 py-3 text-sm text-watch-text-muted">#{order.id}</td>
                                    <td className="px-4 py-3 text-sm text-watch-text-muted">{formatDate(order.created)}</td>
                                    <td className="px-4 py-3 text-sm text-watch-primary">{order.customer_name || 'Гость'}</td>
                                    <td className="px-4 py-3 text-sm text-watch-primary">{order.user_id ? 'Авторизован' : 'Гость'}</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-watch-primary">
                                        {order.total_price?.toLocaleString()} ₽
                                    </td>
                                    <td className="px-4 py-3 text-sm">{getStatusBadge(order.status)}</td>
                                    <td className="px-4 py-3 text-sm text-watch-text-muted">{getStatusPay(order.payment_status)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <button
                                                onClick={() => { setSelectedOrder(order); setShowDetails(true); }}
                                                className="p-2 text-watch-primary hover:bg-watch-bg-alt rounded-lg transition"
                                                aria-label="Детали"
                                            >
                                                📄
                                            </button>
                                            {order.status !== 'cancelled' && order.status !== 'delivered' && (
                                                <button
                                                    onClick={() => { setSelectedOrder(order); setShowCancelModal(true); }}
                                                    className="p-2 text-watch-danger hover:bg-red-50 rounded-lg transition"
                                                    aria-label="Отменить"
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showCancelModal && selectedOrder && (
                <OrderDetailCancel order={selectedOrder} onClose={() => setShowCancelModal(false)} />
            )}
            {showDetails && selectedOrder && (
                <OrderDetailsModal order={selectedOrder} onClose={() => setShowDetails(false)} />
            )}
        </div>
    );
}

export default Orders;
