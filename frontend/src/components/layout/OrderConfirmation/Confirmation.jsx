import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Package, CreditCard, Truck, ArrowRight, AlertCircle } from 'lucide-react';
import NavBar from '../../common/NavBar';
import Loader from '../../ui/Loader';
import { orderAPI } from '../../../api/order';

const DELIVERY_MAP = {
    courier: '🚚 Курьер',
    pickup: '📦 Самовывоз',
    post: '📮 Почта',
};

const PAYMENT_MAP = {
    card: '💳 Карта',
    cash: '💰 Наличные',
    sbp: '📱 СБП',
};

const STATUS_MAP = {
    new: { label: 'Новый', color: 'text-watch-warning' },
    processing: { label: 'В обработке', color: 'text-watch-warning' },
    ready: { label: 'Готов к отправке', color: 'text-watch-success' },
    shipped: { label: 'Отправлен', color: 'text-watch-primary' },
    delivered: { label: 'Доставлен', color: 'text-watch-success' },
    cancelled: { label: 'Отменён', color: 'text-watch-danger' },
};

const PAYMENT_STATUS_MAP = {
    pending: { label: 'Ожидает оплаты', color: 'text-watch-warning' },
    paid: { label: 'Оплачен', color: 'text-watch-success' },
    failed: { label: 'Ошибка оплаты', color: 'text-watch-danger' },
    refunded: { label: 'Возврат', color: 'text-watch-text-muted' },
    not_paid: { label: 'Не оплачено', color: 'text-watch-danger' },
};

const Confirmation = () => {
    const { id } = useParams();

    const { data: order, isLoading, error } = useQuery({
        queryKey: ['order', id],
        queryFn: async () => await orderAPI.getOrder(id),
        staleTime: 5 * 60 * 1000,
        retry: 3,
        refetchOnWindowFocus: true,
        enabled: !!id,
    });

    if (isLoading) return <Loader />;

    console.log("in confirmation", order)

    // Ошибка загрузки
    if (error) {
        return (
            <div className="min-h-dvh bg-watch-bg">
                <NavBar />
                <div className="max-w-2xl mx-auto px-4 pt-24 pb-12 text-center">
                    <div className="bg-watch-surface border border-watch-border rounded-2xl p-8">
                        <p className="text-watch-danger mb-4">
                            Не удалось загрузить заказ: {error?.response?.data?.detail || error?.message || 'Неизвестная ошибка'}
                        </p>
                        <Link
                            to="/"
                            className="inline-block px-6 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition"
                        >
                            На главную
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Заказ не найден
    if (!order) {
        return (
            <div className="min-h-dvh bg-watch-bg">
                <NavBar />
                <div className="max-w-2xl mx-auto px-4 pt-24 pb-12 text-center">
                    <div className="bg-watch-surface border border-watch-border rounded-2xl p-8">
                        <p className="text-watch-text-muted mb-4">Заказ не найден</p>
                        <Link
                            to="/"
                            className="inline-block px-6 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition"
                        >
                            На главную
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ✅ Гость + онлайн-оплата + не оплачено → экран «Оплата не завершена»
    const isGuestUnpaid =
        order.user_id == null &&
        ['card', 'sbp'].includes(order.payment_method) &&
        order.payment_status === 'pending';

    if (isGuestUnpaid) {
        return (
            <div className="min-h-dvh bg-watch-bg">
                <div className="max-w-2xl mx-auto px-4 pt-24 pb-12 text-center">
                    <div className="bg-watch-surface border border-watch-border rounded-2xl p-8">
                        <div className="w-16 h-16 rounded-full bg-watch-warning/10 text-watch-warning flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="w-9 h-9" />
                        </div>
                        <h1 className="font-serif text-2xl font-bold text-watch-primary mb-2">
                            Оплата не завершена
                        </h1>
                        <p className="text-watch-text-muted mb-6">
                            Заказ <span className="font-medium text-watch-primary">#{order.order_number || order.id}</span> не оформлен,
                            нлайн-оплата не была завершена.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition"
                            >
                                Войти
                            </Link>
                            <Link
                                to="/catalog"
                                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 border border-watch-border text-watch-primary font-semibold rounded-lg hover:bg-watch-bg-alt transition"
                            >
                                В каталог
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const statusInfo = STATUS_MAP[order.status] || { label: order.status, color: 'text-watch-text-muted' };
    const paymentStatusInfo = PAYMENT_STATUS_MAP[order.payment_status] || { label: order.payment_status, color: 'text-watch-text-muted' };

    return (
        <div className="min-h-dvh bg-watch-bg">
            <div className="max-w-2xl mx-auto px-4 pt-24 pb-12">
                {/* Карточка подтверждения */}
                <div className="relative overflow-hidden bg-watch-primary rounded-2xl shadow-xl mb-6">
                    <div
                        className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-watch-accent/20 blur-3xl pointer-events-none"
                        aria-hidden="true"
                    />
                    <div className="relative p-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-watch-success/20 text-watch-success flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-9 h-9" />
                        </div>
                        <h1 className="font-serif text-2xl md:text-3xl font-bold text-white">
                            Заказ #{order.order_number || order.id} оформлен!
                        </h1>
                        <p className="text-watch-text-light mt-2 text-sm md:text-base">
                            Мы отправили подтверждение на {order.customer_email}
                        </p>
                    </div>
                </div>

                {/* Детали */}
                <div className="bg-watch-surface border border-watch-border rounded-2xl p-6 md:p-8 shadow-sm">
                    <h2 className="font-serif text-lg md:text-xl font-bold text-watch-primary mb-4">
                        Детали заказа
                    </h2>

                    <div className="space-y-3">
                        <DetailRow
                            icon={Truck}
                            label="Способ доставки"
                            value={DELIVERY_MAP[order.delivery_method] || order.delivery_method || '—'}
                        />
                        <DetailRow
                            icon={CreditCard}
                            label="Способ оплаты"
                            value={PAYMENT_MAP[order.payment_method] || order.payment_method || '—'}
                        />
                        <DetailRow
                            icon={Package}
                            label="Статус"
                            value={statusInfo.label}
                            valueClass={statusInfo.color}
                        />
                        <DetailRow
                            icon={Package}
                            label="Статус платежа"
                            value={paymentStatusInfo.label}
                            valueClass={paymentStatusInfo.color}
                        />

                        <div className="pt-4 border-t border-watch-border space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-watch-text-muted">Стоимость товара</span>
                                <span className="text-watch-primary">
                                    {(order.total_price || 0).toLocaleString()} ₽
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-watch-text-muted">Стоимость доставки</span>
                                <span className={order.delivery_price > 0 ? 'text-watch-primary' : 'text-watch-success'}>
                                    {order.delivery_price > 0 ? `${order.delivery_price.toLocaleString()} ₽` : 'Бесплатно'}
                                </span>
                            </div>
                            <div className="flex justify-between items-baseline pt-2 border-t border-watch-border">
                                <span className="text-sm font-medium text-watch-primary">Итого</span>
                                <span className="font-serif text-xl font-bold text-watch-accent-dark">
                                    {((order.total_price || 0) + (order.delivery_price || 0)).toLocaleString()} ₽
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Кнопки */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition"
                    >
                        На главную
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                    {order.user_id != null && (
                        <Link
                            to="/profile"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-watch-border text-watch-primary font-semibold rounded-lg hover:bg-watch-bg-alt transition"
                        >
                            Мои заказы
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

function DetailRow({ icon: Icon, label, value, valueClass = 'text-watch-primary' }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm text-watch-text-muted">
                <Icon className="w-4 h-4" />
                {label}
            </span>
            <span className={`font-medium text-sm ${valueClass}`}>{value}</span>
        </div>
    );
}

export default Confirmation;