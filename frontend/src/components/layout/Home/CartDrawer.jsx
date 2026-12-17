import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { XMarkIcon, PlusIcon, MinusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toggleCart } from '../../../store/slices/cartSlice';
import { useCartActions } from '../../../hooks/useCartActions';
import useCartChecker from '../../../hooks/useCartChecker';

export default function CartDrawer({ isAuthenticated }) {
    const dispatch = useDispatch();
    const { items, totalQuantity, totalPrice, isOpen } = useSelector((state) => state.cart);
    const { handleIncrease, handleDecrease, handleRemoveItem, handleClearCart } = useCartActions(isAuthenticated);
    const { checkCartActual, checking, loading } = useCartChecker(isAuthenticated);

    useEffect(() => {
        if (isOpen) checkCartActual();
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex justify-end"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {/* Затемнение */}
                    <motion.div
                        className="absolute inset-0 bg-watch-dark/60 backdrop-blur-sm cursor-pointer"
                        onClick={() => dispatch(toggleCart())}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />

                    {/* Панель корзины */}
                    <motion.aside
                        className="relative w-full sm:w-[420px] h-full bg-watch-surface shadow-2xl flex flex-col"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
                    >
                        {/* Заголовок */}
                        <header className="flex items-center justify-between px-5 py-4 border-b border-watch-border flex-shrink-0">
                            <h2 className="font-serif text-xl font-bold text-watch-primary">
                                Корзина
                                {totalQuantity > 0 && (
                                    <span className="ml-2 text-sm font-sans font-medium text-watch-text-muted">
                                        ({totalQuantity})
                                    </span>
                                )}
                            </h2>
                            <button
                                onClick={() => dispatch(toggleCart())}
                                className="p-2 rounded-full text-watch-text-muted hover:text-watch-primary hover:bg-watch-bg-alt transition"
                                aria-label="Закрыть корзину"
                            >
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </header>

                        {/* Контент */}
                        <div className="flex-1 overflow-y-auto">
                            {(loading || checking) ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-10 h-10 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
                                        <p className="text-sm text-watch-text-muted">Проверка корзины...</p>
                                    </div>
                                </div>
                            ) : items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full px-6 text-center">
                                    
                                    <p className="text-watch-text-muted mb-4">Корзина пуста</p>
                                    <button
                                        onClick={() => dispatch(toggleCart())}
                                        className="px-5 py-2.5 bg-watch-primary hover:bg-watch-primary-light text-white text-sm font-semibold rounded-full transition"
                                    >
                                        Продолжить покупки
                                    </button>
                                </div>
                            ) : (
                                <ul className="divide-y divide-watch-border">
                                    {items.map((item) => (
                                        <li key={item.id} className="flex gap-3 px-5 py-4 items-center">
                                            <img
                                                src={item.image_url || '/placeholder.jpg'}
                                                alt={item.name}
                                                className="w-20 h-20 object-cover rounded-lg bg-watch-bg-alt flex-shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-sm text-watch-primary truncate">
                                                    {item.name}
                                                </p>
                                                <p className="text-xs text-watch-text-muted truncate">
                                                    {item.brand || 'Без бренда'}
                                                </p>
                                                <p className={`font-semibold text-sm mt-1 ${item.price_changed ? 'text-watch-danger line-through' : 'text-watch-primary'}`}>
                                                    {item.price?.toLocaleString()} ₽
                                                </p>
                                                {item.old_price && (
                                                    <p className="text-xs text-watch-success font-medium">
                                                        Было: {item.old_price?.toLocaleString()} ₽
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                <button
                                                    onClick={() => handleDecrease(item)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-watch-border text-watch-primary hover:bg-watch-bg-alt transition"
                                                    aria-label="Уменьшить"
                                                >
                                                    <MinusIcon className="w-3.5 h-3.5" />
                                                </button>
                                                <span className="w-7 text-center text-sm font-medium text-watch-primary">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => handleIncrease(item)}
                                                    disabled={item.quantity >= item.maxquantity}
                                                    className={`w-8 h-8 flex items-center justify-center rounded-full border transition ${
                                                        item.quantity >= item.maxquantity
                                                            ? 'border-watch-border text-watch-text-muted opacity-50 cursor-not-allowed'
                                                            : 'border-watch-border text-watch-primary hover:bg-watch-bg-alt'
                                                    }`}
                                                    aria-label="Увеличить"
                                                >
                                                    <PlusIcon className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => handleRemoveItem(item.id)}
                                                    className="ml-1 w-8 h-8 flex items-center justify-center rounded-full text-watch-text-muted hover:text-watch-danger hover:bg-red-50 transition"
                                                    aria-label="Удалить товар"
                                                >
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Итог */}
                        {items.length > 0 && !loading && !checking && (
                            <footer className="border-t border-watch-border px-5 py-4 flex-shrink-0 bg-watch-surface">
                                <div className="flex justify-between items-baseline mb-1">
                                    <span className="text-sm text-watch-text-muted">Товаров: {totalQuantity} шт.</span>
                                </div>
                                <div className="flex justify-between items-baseline mb-4">
                                    <span className="text-base font-medium text-watch-primary">Итого</span>
                                    <span className="font-serif text-2xl font-bold text-watch-primary">
                                        {totalPrice?.toLocaleString()} ₽
                                    </span>
                                </div>

                                <button
                                    onClick={handleClearCart}
                                    className="w-full py-2 text-xs text-watch-text-muted hover:text-watch-danger transition"
                                >
                                    Очистить корзину
                                </button>

                                <Link
                                    to="/checkout"
                                    onClick={() => dispatch(toggleCart())}
                                    className="block w-full mt-2 py-3 text-center bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-xl transition hover:shadow-lg"
                                >
                                    Оформить заказ
                                </Link>
                            </footer>
                        )}
                    </motion.aside>
                </motion.div>
            )}
        </AnimatePresence>
    );
}