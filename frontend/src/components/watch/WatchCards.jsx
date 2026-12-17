import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiX } from 'react-icons/fi';

const WatchCards = ({ watch, onAddToCart, isAuthenticated = false, isAddingToCart = false }) => {
    const navigate = useNavigate();
    const [zoomed, setZoomed] = useState(false);

    const openZoom = (e) => {
        e.stopPropagation();
        setZoomed(true);
    };

    const closeZoom = (e) => {
        e?.stopPropagation();
        setZoomed(false);
    };

    return (
        <>
            <div className="shadow-md group relative flex flex-col bg-watch-surface p-3 sm:p-4 rounded-xl transition-all hover:shadow-lg h-full">
                {/* Изображение — квадрат на мобильном, портрет 4:5 на десктопе */}
                <div
                    className="relative mb-3 sm:mb-4 flex aspect-square md:aspect-[4/5] items-center justify-center overflow-hidden bg-watch-bg-alt cursor-zoom-in"
                    onClick={openZoom}
                >
                    <img
                        src={watch.image_url}
                        alt={watch.brand?.name || 'Часы'}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                    />

                    {/* Кнопки — компактные на мобильном */}
                    <div
                        className="absolute left-2 right-2 bottom-2 sm:left-3 sm:right-3 sm:bottom-3 flex gap-1.5 sm:gap-2
                        opacity-100 translate-y-0
                        md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0
                        transition-all duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={async (e) => {
                                e.stopPropagation();
                                await onAddToCart?.(watch, e);
                            }}
                            disabled={isAddingToCart || watch.stock <= 0}
                            className={`p-2 sm:p-2.5 rounded shadow-lg transition-all duration-300 flex-shrink-0 ${
                                isAddingToCart
                                    ? 'bg-watch-text-muted cursor-not-allowed'
                                    : 'bg-watch-primary hover:bg-watch-primary-light disabled:opacity-50'
                            }`}
                            aria-label="Добавить в корзину"
                        >
                            {isAddingToCart ? (
                                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <FiShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                            )}
                        </button>

                        <button
                            onClick={async (e) => {
                                e.stopPropagation();
                                navigate(`/checkout?quick_buy=${watch.id}`);
                            }}
                            disabled={isAddingToCart || watch.stock <= 0}
                            className="flex-1 sm:flex-none sm:ml-auto min-w-0 px-2 sm:px-3 py-1.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary text-[10px] sm:text-xs font-semibold shadow-lg transition-all duration-300 disabled:opacity-50 whitespace-nowrap rounded truncate"
                        >
                            {isAddingToCart ? (
                                '...'
                            ) : (
                                <>
                                    <span className="sm:hidden">Купить</span>
                                    <span className="hidden sm:inline">⚡ Быстрый заказ</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Информация */}
                <div className="text-center flex-1 flex flex-col justify-between">
                    <div>
                        <h3 className="text-xs sm:text-sm font-medium text-watch-primary line-clamp-2 mb-1">
                            {watch.model || 'Без модели'}
                        </h3>
                        <p className="text-[11px] sm:text-sm text-watch-text-muted line-clamp-1 mb-1">
                            {watch.brand?.name || watch?.brand || 'Без бренда'}
                        </p>
                    </div>
                    <div className="text-sm sm:text-lg font-semibold text-watch-primary">
                        {watch.price?.toLocaleString()} ₽
                    </div>
                </div>
            </div>

            {/* Полноэкранный зум — вне карточки, fixed */}
            {zoomed && (
                <div
                    className="fixed inset-0 z-[100] bg-watch-dark/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
                    onClick={closeZoom}
                >
                    <button
                        onClick={closeZoom}
                        className="absolute top-4 right-4 p-2 rounded-full bg-watch-surface/10 hover:bg-watch-surface/20 text-white transition"
                        aria-label="Закрыть"
                    >
                        <FiX className="w-6 h-6" />
                    </button>

                    <img
                        src={watch.image_url}
                        alt={watch.brand?.name || 'Часы'}
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl cursor-zoom-out"
                        onClick={closeZoom}
                    />
                </div>
            )}
        </>
    );
};

export default WatchCards;