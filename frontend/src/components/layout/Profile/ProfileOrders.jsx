import React, { useEffect } from 'react';
import { orderAPI } from '../../../api/order';
import { Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentAPI } from '../../../api/payment'
const ProfileOrders = () => {
    const formatDate = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const { data: orders = [], isLoading, isError } = useQuery({
        queryKey: ['user-orders'],
        queryFn: async () => {
            const response = await orderAPI.getUserOrder();
            return response;
        },
        retry: (failureCount, error) => {
            if (error?.response?.status === 401) return false;
            if (error?.response?.status === 404) return false;
            return failureCount < 2;
        },
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[200px]">
                <div className="w-8 h-8 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="bg-watch-surface rounded-2xl shadow-sm p-8 text-center text-watch-danger">
                Не удалось загрузить заказы. Попробуйте позже.
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="bg-watch-surface rounded-2xl shadow-sm p-8 text-center">
                <Package className="w-12 h-12 text-watch-border mx-auto mb-4" />
                <p className="text-watch-text-muted">У вас пока нет заказов</p>
            </div>
        );
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircle className="w-5 h-5 text-watch-success" />;
            case 'processing': return <Clock className="w-5 h-5 text-watch-warning" />;
            case 'cancelled': return <XCircle className="w-5 h-5 text-watch-danger" />;
            default: return <Package className="w-5 h-5 text-watch-text-muted" />;
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'completed': return 'Выполнен';
            case 'new': return 'В обработке';
            case 'ready': return 'Готов к отправке';
            case 'cancelled': return 'Отменён';
            default: return 'Неизвестно';
        }
    };

    const getDeliveryMethod = (status) => {
        switch (status) {
            case 'courier': return 'Курьер';
            case 'pickup': return 'Самовывоз';
            case 'post': return 'Почтой';
            default: return 'Неизвестно';
        }
    };

    const getStatusPay = (status) => {
        switch (status) {
            case 'pending': return 'Ожидает оплаты';
            case 'paid': return 'Оплачено';
            case 'failed': return 'Ошибка оплаты';
            case 'refunded': return 'Возврат';
            case 'not_paid': return 'Не оплачено';
            default: return 'Неизвестно';
        }
    };

    const handlePay = async (order) => {
        try {
            const paymentResponse = await paymentAPI.createPayment({
                order_id: order.id,
                amount: order.total_price,
            });
            window.location.href = paymentResponse.payment_url;
        } catch (error) {
            console.error('Ошибка создания платежа:', error);
            alert(`❌ ${error.response?.data?.detail || 'Не удалось перейти к оплате'}`);
        }
    };

    return (
        <div className="bg-watch-surface rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-watch-border">
                <h2 className="font-serif text-lg md:text-xl font-bold text-watch-primary">
                    Мои заказы
                </h2>
            </div>

            <div className="divide-y divide-watch-border">
                {orders.map((order) => (
                    <div key={order.id} className="p-4 md:p-5 hover:bg-watch-bg-alt/50 transition">
                        {/* Шапка заказа */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                {getStatusIcon(order.status)}
                                <div>
                                    <p className="font-serif font-bold text-watch-primary">
                                        Заказ #{order.order_number}
                                    </p>
                                    <p className="text-xs md:text-sm text-watch-text-muted">
                                        {formatDate(order.created)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 text-right">
                                <p className="font-serif text-lg font-bold text-watch-primary">
                                    {(order.total_price + (order.delivery_price || 0)).toLocaleString()} ₽
                                </p>
                                <div className="flex flex-col sm:items-end gap-0.5">
                                    <p className="text-xs md:text-sm text-watch-text-muted">
                                        {getStatusText(order.status)}
                                    </p>
                                    <p className={`text-xs md:text-sm font-medium ${
                                        order.payment_status === 'paid'
                                            ? 'text-watch-success'
                                            : order.payment_status === 'pending'
                                            ? 'text-watch-warning'
                                            : 'text-watch-text-muted'
                                    }`}>
                                        {getStatusPay(order.payment_status)}
                                    </p>
                                </div>

                                {order.payment_status === 'pending' && order.status !== 'cancelled' && (
                                    <button
                                        onClick={() => handlePay(order)}
                                        className="mt-1 px-4 py-2 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary text-sm font-semibold rounded-xl transition hover:shadow-md"
                                    >
                                        Оплатить
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Товары в заказе */}
                        {order.items && order.items.length > 0 && (
                            <div className="border-t border-watch-border pt-4 mt-4">
                                <h3 className="font-serif text-sm md:text-base font-semibold text-watch-primary mb-3">
                                    Товары
                                </h3>
                                <div className="space-y-2">
                                    {order.items.map((item, itemIndex) => (
                                        <div
                                            key={itemIndex}
                                            className="flex justify-between items-center p-3 bg-watch-bg-alt rounded-xl"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-medium text-sm md:text-base text-watch-primary truncate">
                                                    {item.product_name || 'Товар'}
                                                </p>
                                                <p className="text-xs md:text-sm text-watch-text-muted">
                                                    {item.quantity} × {item.price.toLocaleString()} ₽
                                                </p>
                                            </div>
                                            <p className="font-semibold text-sm md:text-base text-watch-primary whitespace-nowrap ml-3">
                                                {(item.price * item.quantity).toLocaleString()} ₽
                                            </p>
                                        </div>
                                    ))}

                                    {/* Доставка */}
                                    <div className="flex justify-between items-center p-3 bg-watch-bg-alt rounded-xl">
                                        <div>
                                            <p className="font-medium text-sm md:text-base text-watch-primary">
                                                {getDeliveryMethod(order.delivery_method)}
                                            </p>
                                        </div>
                                        <p className="font-semibold text-sm md:text-base text-watch-primary whitespace-nowrap ml-3">
                                            {(order.delivery_price || 0).toLocaleString()} ₽
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProfileOrders;