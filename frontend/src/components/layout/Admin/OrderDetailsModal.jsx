import { XMarkIcon, ClipboardDocumentListIcon, BanknotesIcon, TruckIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi } from '../../../api/admin';

const STATUS_MAP = {
    new: { label: 'Новый', color: 'bg-watch-warning/10 text-watch-warning' },
    processing: { label: 'В обработке', color: 'bg-watch-primary/10 text-watch-primary' },
    ready: { label: 'Готов к отправке', color: 'bg-watch-success/10 text-watch-success' },
    shipped: { label: 'Отправлен', color: 'bg-watch-primary/10 text-watch-primary' },
    delivered: { label: 'Доставлен', color: 'bg-watch-success/10 text-watch-success' },
    cancelled: { label: 'Отменён', color: 'bg-watch-danger/10 text-watch-danger' },
};

const PAYMENT_STATUS_MAP = {
    pending: { label: 'Ожидает оплаты', color: 'bg-watch-warning/10 text-watch-warning' },
    paid: { label: 'Оплачен', color: 'bg-watch-success/10 text-watch-success' },
    failed: { label: 'Ошибка оплаты', color: 'bg-watch-danger/10 text-watch-danger' },
    refunded: { label: 'Возврат средств', color: 'bg-watch-bg-alt text-watch-text-muted' },
};

const DELIVERY_METHOD_MAP = {
    courier: '🚚 Курьер',
    pickup: '📦 Самовывоз',
    post: '📮 Почта',
};

const PAYMENT_METHOD_MAP = {
    card: '💳 Карта',
    cash: '💰 Наличные',
    sbp: '📱 СБП',
};

const OrderDetailsModal = ({ order, onClose }) => {
    const queryClient = useQueryClient();

    // ===== Мутация обновления статуса =====
    const updateMutation = useMutation({
        mutationFn: async ({ id, payload }) => {
            return await adminApi.updateOrderStatus(id, payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
            queryClient.invalidateQueries({ queryKey: ['admin-orders-stats'] });
            toast.success('Статус обновлён');
            onClose();
        },
        onError: (error) => {
            toast.error(error?.response?.data?.detail || 'Не удалось обновить статус');
        },
    });

    const handleStatus = (status) => {
        updateMutation.mutate({ id: order.id, payload: {status: status } });
    };

    const handleConfirmPayment = () => {
        updateMutation.mutate({ id: order.id, payload: { payment_status: 'paid' } });
    };

    if (!order) return null;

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

    const statusInfo = STATUS_MAP[order.status] || { label: order.status, color: 'bg-watch-bg-alt text-watch-text-muted' };
    const paymentStatusInfo = PAYMENT_STATUS_MAP[order.payment_status] || { label: order.payment_status, color: 'bg-watch-bg-alt text-watch-text-muted' };
    const totalPrice = (order.total_price || 0) + (order.delivery_price || 0);
    const isPaid = order.payment_status === 'paid';
    const isPending = updateMutation.isPending;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-watch-dark/60 backdrop-blur-sm">
            <div className="bg-watch-surface border border-watch-border rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                {/* Заголовок */}
                <div className="sticky top-0 bg-watch-surface border-b border-watch-border px-6 py-4 flex justify-between items-center rounded-t-2xl z-10">
                    <h2 className="font-serif text-xl md:text-2xl font-bold text-watch-primary">
                        Заказ #{order.order_number}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-watch-text-muted hover:text-watch-primary hover:bg-watch-bg-alt rounded-full transition"
                        aria-label="Закрыть"
                    >
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Содержимое */}
                <div className="p-6 space-y-6">
                    {/* Статусы */}
                    <div className="flex flex-wrap gap-3 items-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                            {statusInfo.label}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${paymentStatusInfo.color}`}>
                            {paymentStatusInfo.label}
                        </span>
                    </div>

                    {/* Клиент + дата */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-watch-bg-alt rounded-xl">
                        <div>
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Клиент</h3>
                            <p className="font-medium text-watch-primary">{order.customer_name}</p>
                            <p className="text-sm text-watch-text-muted">{order.customer_email}</p>
                            <p className="text-sm text-watch-text-muted">{order.customer_phone}</p>
                        </div>
                        <div>
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Дата заказа</h3>
                            <p className="font-medium text-watch-primary">{formatDate(order.created)}</p>
                            {order.user_id && (
                                <p className="text-sm text-watch-text-muted">User ID: {order.user_id}</p>
                            )}
                        </div>
                    </div>

                    {/* Доставка + оплата */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-watch-bg-alt rounded-xl">
                        <div>
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Доставка</h3>
                            <p className="font-medium text-watch-primary">
                                {DELIVERY_METHOD_MAP[order.delivery_method] || order.delivery_method}
                            </p>
                            <p className="text-sm text-watch-text-muted">{order.delivery_address || 'Адрес не указан'}</p>
                            <p className="text-sm text-watch-text-muted">Стоимость: {order.delivery_price || 0} ₽</p>
                        </div>
                        <div>
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Оплата</h3>
                            <p className="font-medium text-watch-primary">
                                {PAYMENT_METHOD_MAP[order.payment_method] || order.payment_method}
                            </p>
                            <p className="text-sm text-watch-text-muted">Статус: {paymentStatusInfo.label}</p>
                            {order.payment_id && (
                                <p className="text-sm text-watch-text-muted">ID: {order.payment_id}</p>
                            )}
                        </div>
                    </div>

                    {/* Комментарий */}
                    {order.comment && (
                        <div className="p-4 bg-watch-bg-alt rounded-xl">
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Комментарий</h3>
                            <p className="text-watch-primary">{order.comment}</p>
                        </div>
                    )}

                    {/* Отмена */}
                    {order.cancelled_by && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-watch-danger/5 border border-watch-danger/20 rounded-xl">
                            <div>
                                <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Отменил</h3>
                                <p className="font-medium text-watch-primary">{order.cancelled_by}</p>
                            </div>
                            <div>
                                <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Дата отмены</h3>
                                <p className="font-medium text-watch-primary">{formatDate(order.cancelled_at)}</p>
                            </div>
                        </div>
                    )}
                    {order.cancel_reason && (
                        <div className="p-4 bg-watch-danger/5 border border-watch-danger/20 rounded-xl">
                            <h3 className="text-xs uppercase tracking-wider text-watch-text-muted mb-1">Причина отмены</h3>
                            <p className="text-watch-primary">{order.cancel_reason}</p>
                        </div>
                    )}

                    {/* Товары */}
                    {order.items && order.items.length > 0 && (
                        <div className="border-t border-watch-border pt-4">
                            <h3 className="font-serif text-sm font-semibold text-watch-primary mb-3">Товары</h3>
                            <div className="space-y-2">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center p-3 bg-watch-bg-alt rounded-xl">
                                        <div className="min-w-0">
                                            <p className="font-medium text-watch-primary truncate">{item.product_name || 'Товар'}</p>
                                            <p className="text-sm text-watch-text-muted">
                                                {item.quantity} × {item.price.toLocaleString()} ₽
                                            </p>
                                        </div>
                                        <p className="font-semibold text-watch-primary whitespace-nowrap ml-3">
                                            {(item.price * item.quantity).toLocaleString()} ₽
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Итоги + кнопки */}
                    <div className="border-t border-watch-border pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-watch-text-muted">Сумма заказа</span>
                            <span className="font-medium text-watch-primary">{(order.total_price || 0).toLocaleString()} ₽</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-watch-text-muted">Доставка</span>
                            <span className="font-medium text-watch-primary">{(order.delivery_price || 0).toLocaleString()} ₽</span>
                        </div>
                        {order.discount > 0 && (
                            <div className="flex justify-between text-sm text-watch-success">
                                <span>Скидка</span>
                                <span>-{order.discount.toLocaleString()} ₽</span>
                            </div>
                        )}
                        <div className="flex justify-between text-lg font-bold pt-2 border-t border-watch-border">
                            <span className="text-watch-primary">Итого</span>
                            <span className="font-serif text-watch-accent-dark">{totalPrice.toLocaleString()} ₽</span>
                        </div>
                    </div>

                    {/* Действия */}
                    <div className="flex flex-wrap gap-2 pt-2">
                        {order.status === 'new' && (
                            <ActionButton onClick={() => handleStatus('processing')} disabled={isPending} icon={ClipboardDocumentListIcon}>
                                Взять в работу
                            </ActionButton>
                        )}
                        {order.status === 'processing' && (
                            <ActionButton onClick={() => handleStatus('ready')} disabled={isPending} icon={ClipboardDocumentListIcon}>
                                Готово
                            </ActionButton>
                        )}

                        {!isPaid && order.status !== 'cancelled' && (
                            <div className="w-full p-3 bg-watch-warning/10 border border-watch-warning/30 rounded-xl">
                                <p className="text-watch-warning text-sm mb-2">
                                    ⏳ Ожидаем оплату. Заказ нельзя отправить.
                                </p>
                                {order.payment_method === 'cash' && (
                                    <button
                                        onClick={handleConfirmPayment}
                                        disabled={isPending}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-watch-success hover:bg-watch-success/90 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
                                    >
                                        <BanknotesIcon className="w-4 h-4" />
                                        Подтвердить оплату
                                    </button>
                                )}
                            </div>
                        )}

                        {order.status === 'ready' && (order.payment_status === 'paid' || order.payment_method === 'cash') && (
                            <ActionButton onClick={() => handleStatus('shipped')} disabled={isPending} icon={TruckIcon}>
                                Отправить
                            </ActionButton>
                        )}

                        {order.status === 'shipped' && (
                            <ActionButton onClick={() => handleStatus('delivered')} disabled={isPending} icon={CheckCircleIcon}>
                                Доставлено
                            </ActionButton>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

function ActionButton({ onClick, disabled, icon: Icon, children }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="inline-flex items-center gap-2 px-4 py-2 bg-watch-primary hover:bg-watch-primary-light text-white text-sm font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {Icon && <Icon className="w-4 h-4" />}
            {children}
        </button>
    );
}

export default OrderDetailsModal;