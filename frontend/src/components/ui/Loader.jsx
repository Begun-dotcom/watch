import React from 'react';

const Loader = () => {
    return (
        <div className="fixed inset-0 bg-watch-surface/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
                <p className="mt-4 text-watch-text-muted font-medium">Загрузка...</p>
            </div>
        </div>
    );
};

export default Loader;