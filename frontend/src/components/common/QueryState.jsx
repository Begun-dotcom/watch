import { Loader2 } from 'lucide-react';

/**
 * Универсальный рендер состояний запроса.
 *
 * @param {boolean} isLoading  — идёт загрузка
 * @param {Error}   error      — ошибка запроса
 * @param {boolean} isEmpty    — данные пусты (например, items.length === 0)
 * @param {string}  emptyText  — текст для пустого состояния
 * @param {number}  minHeight  — минимальная высота блока (px), чтобы не «прыгало»
 * @param {ReactNode} children — что рендерить, если данные есть
 */
export default function QueryState({
    isLoading,
    error,
    isEmpty = false,
    emptyText = 'Ничего не найдено',
    minHeight = 587,
    children,
}) {
    const style = { minHeight: `${minHeight}px` };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center" style={style}>
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
                    <span className="text-sm text-watch-text-muted">Загрузка...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div
                className="flex items-center justify-center text-center py-12 text-watch-danger"
                style={style}
            >
                Ошибка загрузки: {error.message || 'Неизвестная ошибка'}
            </div>
        );
    }

    if (isEmpty) {
        return (
            <div
                className="flex items-center justify-center text-center py-12 text-watch-text-muted"
                style={style}
            >
                {emptyText}
            </div>
        );
    }

    return children;
}