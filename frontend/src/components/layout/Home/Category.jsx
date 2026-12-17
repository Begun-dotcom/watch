import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { watchApi } from '../../../api/watches';
import Container from '../../common/Container';

const TABS = [
    { key: 'mechanisms', label: 'Механизм' },
    { key: 'brands', label: 'Бренд' },
    { key: 'styles', label: 'Стиль' },
    { key: 'countries', label: 'Страна' },
];

const TAB_NAMES = {
    mechanisms: 'Механизму',
    brands: 'Бренду',
    styles: 'Стилю',
    countries: 'Стране производства',
};

const TAB_TO_QUERY_KEY = {
    brands: 'brand',
    styles: 'style',
    mechanisms: 'mechanism',
    countries: 'country',
    genders: 'gender',
};

function Category() {
    const [activeTabCategory, setActiveTabCategory] = useState('brands');

    const { data: categories = [], isLoading, error } = useQuery({
        queryKey: ['categories', activeTabCategory],
        queryFn: () => watchApi.getCategory({ type: activeTabCategory }),
        staleTime: 5 * 60 * 1000,
        retry: 3,
        refetchOnWindowFocus: true,
    });

    const items = categories?.items ?? [];
    const count = categories?.count ?? 0;

    return (
        <section className="bg-watch-bg ">
            <Container className="pt-10 md:pt-14">
                {/* Заголовок */}
                <div className="mb-6 md:mb-8 text-center">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[50px] font-medium uppercase tracking-wide text-watch-primary pb-2 leading-tight">
                        Выберите идеальные часы
                    </h2>
                    <p className="text-watch-text-muted text-sm sm:text-base md:text-lg mt-1 pb-4">
                        По {TAB_NAMES[activeTabCategory] || 'категориям'}
                    </p>

                    {/* Табы — на мобильном горизонтальный скролл, на десктопе в ряд */}
                    <div className="inline-flex max-w-full p-1">
                        <div className="flex bg-watch-bg-alt rounded-lg p-1 overflow-x-auto scrollbar-hide">
                            {TABS.map(({ key, label }) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveTabCategory(key)}
                                    className={`px-3 sm:px-4 md:px-6 py-1.5 text-xs sm:text-sm md:text-base lg:text-[14px] font-semibold transition whitespace-nowrap ${
                                        activeTabCategory === key
                                            ? 'bg-watch-primary shadow-sm text-white'
                                            : 'text-watch-primary hover:text-watch-text-muted border border-watch-primary'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Сетка категорий */}
                {isLoading ? (
                    <div className="flex items-center justify-center min-h-[160px] md:min-h-[200px]">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-10 h-10 border-4 border-watch-border border-t-watch-primary rounded-full animate-spin" />
                            <span className="text-sm text-watch-text-muted">Загрузка...</span>
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-center py-12 text-watch-danger min-h-[300px] md:min-h-[160px]">
                        Ошибка загрузки: {error.message}
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-12 text-watch-text-muted min-h-[300px] md:min-h-[160px]">
                        Категории не найдены
                    </div>
                ) : (
                    <div className="px-2.5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                        {items.slice(0, 4).map((cat, idx) => (
                            <Link 
                                key={cat.id}
                                to={`/catalog?${TAB_TO_QUERY_KEY[activeTabCategory] ?? activeTabCategory}=${encodeURIComponent(cat.name)}`}
                                className="shadow-md hover:shadow-xl transition p-4 group relative rounded-xl flex flex-col bg-watch-surface p-3 sm:p-4 min-h-[160px] sm:min-h-[180px] md:min-h-[200px]"
                            >
                                <div className="text-3xl sm:text-4xl mb-3 group-hover:scale-110 transition-transform">
                                    {cat.icon}
                                </div>
                                <div className="font-medium text-sm sm:text-base text-watch-primary">
                                    {cat.name}
                                </div>
                                <div className="text-xs sm:text-sm text-watch-text-muted mt-1">
                                    {count} моделей
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </Container>
        </section>
    );
}

export default Category;