import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, AlertTriangle } from 'lucide-react';
import { adminApi } from '../../../api/admin';

function OrderDetailCancel({ order, onClose }) {
    const queryClient = useQueryClient();
    const [cancelReason, setCancelReason] = useState('');
    const [error, setError] = useState('');

    console.log(order)

    const updateMutation = useMutation({
        mutationFn: async ({ order, cancelReason }) => {
            return await adminApi.cancelOrder(order.id, {cancelReason : cancelReason} );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
            queryClient.invalidateQueries({ queryKey: ['admin-orders-stats'] });
            onClose();
        },
        onError: (error) => {
            setError(error?.response?.data?.detail || 'Не удалось отменить заказ');
        },
    });

    const handleSubmit = () => {
        updateMutation.mutate({ order, cancelReason });
    };

    return (
        <div className="fixed inset-0 bg-watch-dark/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-watch-surface border border-watch-border rounded-2xl max-w-md w-full p-6 shadow-2xl">
                {/* Заголовок */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-watch-danger" />
                        <h3 className="font-serif text-lg font-bold text-watch-primary">
                            Отмена заказа
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-watch-text-muted hover:text-watch-primary hover:bg-watch-bg-alt rounded-full transition"
                        aria-label="Закрыть"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <p className="text-sm text-watch-text-muted mb-4">
                    Заказ <span className="font-medium text-watch-primary">#{order.order_number}</span> будет отменён.
                    Товары вернутся на склад.
                </p>

                <textarea
                    placeholder="Причина отмены (опционально)"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    rows="3"
                    className="w-full px-4 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition resize-none mb-4"
                />

                {error && (
                    <div className="bg-red-50 border border-red-200 text-watch-danger text-sm px-4 py-2.5 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <div className="flex gap-2">
                    <button
                        onClick={onClose}
                        disabled={updateMutation.isPending}
                        className="flex-1 px-4 py-2.5 border border-watch-border text-watch-primary rounded-lg hover:bg-watch-bg-alt transition disabled:opacity-50"
                    >
                        Отмена
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={updateMutation.isPending}
                        className="flex-1 px-4 py-2.5 bg-watch-danger hover:bg-red-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
                    >
                        {updateMutation.isPending ? 'Отмена...' : 'Подтвердить отмену'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default OrderDetailCancel;
