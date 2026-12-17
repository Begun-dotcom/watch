import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import CatalogFilters from './CatalogFilters';

export default function CatalogMobileFilters({ isOpen, onClose, filters, onChange, onReset, brands = [], countries = [], mechanisms = [], genders = [], styles = []}) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 lg:hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div
                        className="absolute inset-0 bg-watch-dark/60 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        className="absolute inset-x-0 bottom-0 bg-watch-surface rounded-t-2xl max-h-[85vh] overflow-y-auto"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'tween', duration: 0.3 }}
                    >
                        <div className="sticky top-0 bg-watch-surface border-b border-watch-border px-4 py-3 flex items-center justify-between">
                            <h2 className="font-serif text-lg font-bold text-watch-primary">Фильтры</h2>
                            <button onClick={onClose} className="p-2 text-watch-text-muted hover:text-watch-primary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4">
                            <CatalogFilters filters={filters} 
                                onChange={onChange} 
                                onReset={onReset} 
                                brands={brands}
                                countries={countries}
                                mechanisms={mechanisms}
                                genders={genders}
                                styles={styles}/>
                            <button
                                onClick={onClose}
                                className="w-full mt-4 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-xl transition"
                            >
                                Применить
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}