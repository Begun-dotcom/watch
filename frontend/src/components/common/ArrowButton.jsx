import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function ArrowButton({ direction = 'right', onClick, disabled = false, className = '' }) {
    const Icon = direction === 'left' ? ArrowLeft : ArrowRight;
    const position = direction === 'left' ? '-left-4' : '-right-4';

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={direction === 'left' ? 'Назад' : 'Вперёд'}
            className={`absolute ${position} top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-watch-border bg-watch-surface p-2 shadow-md transition hover:bg-watch-bg-alt disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-watch-surface lg:block ${className}`}
        >
            <Icon size={20} className="text-watch-text-muted" />
        </button>
    );
}