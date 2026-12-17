import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import Container from '../../common/Container';
import QueryState from '../../../components/common/QueryState';
import WatchCards from '../../../components/watch/WatchCards';
import CatalogFilters from '../Catalog/CatalogFilters';
import CatalogMobileFilters from '../Catalog/CatalogMobileFilters';
import CatalogSort from '../Catalog/CatalogSort';
import { watchApi } from '../../../api/watches';
import { useAddToCart } from '../../../hooks/useAddToCart';

const PER_PAGE = 16;

export default function CatalogMain({ isAuthenticated }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const { handleAddToCart, isAddingToCart } = useAddToCart(isAuthenticated);

    // Фильтры из URL (чтобы шарить ссылку)
    const filters = {
        search: searchParams.get('search') || '',
        brand: searchParams.get('brand') || '',
        gender: searchParams.get('gender') || '',
        style: searchParams.get('style') || '',
        mechanism: searchParams.get('mechanism') || '',
        country: searchParams.get('country') || '',
        price_min: searchParams.get('price_min') || undefined,   // ← undefined, не ""
        price_max: searchParams.get('price_max') || undefined,
        sort: searchParams.get('sort') || 'new',
        page: parseInt(searchParams.get('page')) || 1,
    };

    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ['catalog', filters],
        queryFn: async () => await watchApi.getWatches(filters),
        staleTime: 2 * 60 * 1000,
        retry: false,
    });

    const { data : brand_catalog = []} = useQuery({
        queryKey: ['brand_catalog'],
        queryFn: async () => await watchApi.getBrands(),
        staleTime: 5 * 60 * 1000,
        retry: 1
    });
    
    const { data: genders_catalog = []} = useQuery({
        queryKey: ['genders_catalog'],
        queryFn: () => watchApi.getGenders(),
        staleTime: 5 * 60 * 1000,
        retry: 1
    });
    const { data: styles_catalog = []} = useQuery({
        queryKey: ['styles_catalog'],
        queryFn: () => watchApi.getStyles(),
        staleTime: 5 * 60 * 1000,
        retry: 1
    });

    const { data: mechanisms_catalog = []} = useQuery({
        queryKey: ['mechanisms_catalog'],
        queryFn: () => watchApi.getMechanisms(),
        staleTime: 5 * 60 * 1000,
        retry:1
    });

    const { data: countries_catalog = []} = useQuery({
        queryKey: ['countries_catalog'],
        queryFn: () => watchApi.getCountry(),
        staleTime: 5 * 60 * 1000,
        retry: 1
    });

    const watches = data?.items || [];
    const total = data?.total || 0;
    const totalPages = Math.ceil(total / PER_PAGE);

    // Обновление фильтра в URL
    const updateFilter = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        next.set('page', '1');   // сброс страницы при смене фильтра
        setSearchParams(next);
    };

    const resetFilters = () => {
        const next = new URLSearchParams();
        if (filters.sort) next.set('sort', filters.sort);
        setSearchParams(next);
    };

    const goToPage = (p) => {
        if (p < 1 || p > totalPages) return;
        const next = new URLSearchParams(searchParams);
        next.set('page', String(p));
        setSearchParams(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Сброс страницы при смене фильтров (кроме page)
    useEffect(() => {
        // если page > totalPages — вернуть на 1
        if (totalPages > 0 && filters.page > totalPages) goToPage(1);
    }, [totalPages]);

    return (
        <div className="min-h-dvh bg-watch-bg pt-14 md:pt-16">
            <Container className="py-8 px-2.5 md:py-12">
                {/* Заголовок */}
                <div className="mb-6 md:mb-8 ">
                    <h1 className="font-serif text-3xl md:text-4xl lg:text-[50px] font-bold text-watch-primary">
                        Каталог часов
                    </h1>
                    <p className="text-watch-text-muted text-sm md:text-base mt-1">
                        {total > 0 ? `${total} моделей` : 'Товар отсутсвует'}
                    </p>
                </div>

                <div className="flex gap-6 lg:gap-8">
                    {/* Левая колонка — фильтры (десктоп) */}
                    <aside className="hidden lg:block w-64 xl:w-72 flex-shrink-0">
                        <div className="sticky top-24">
                            <CatalogFilters
                                filters={filters}
                                onChange={updateFilter}
                                onReset={resetFilters}
                                brands={brand_catalog}
                                countries={countries_catalog}
                                mechanisms={mechanisms_catalog}
                                genders={genders_catalog}
                                styles={styles_catalog}
                            />
                        </div>
                    </aside>

                    {/* Правая колонка — сортировка + сетка */}
                    <div className="flex-1 min-w-0">
                        {/* Панель над сеткой: сортировка + кнопка фильтров (мобильный) */}
                        <div className="flex items-center justify-between gap-3 mb-4 md:mb-6">
                            <button
                                onClick={() => setMobileFiltersOpen(true)}
                                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-watch-surface border border-watch-border rounded-lg text-sm text-watch-primary"
                            >
                                <SlidersHorizontal className="w-4 h-4" />
                                Фильтры
                            </button>

                            <CatalogSort
                                value={filters.sort}
                                onChange={(v) => updateFilter('sort', v)}
                            />
                        </div>

                        {/* Активные фильтры — чипсы */}
                        <ActiveFilters filters={filters} onChange={updateFilter} onReset={resetFilters} />

                        {/* Сетка товаров */}
                        <QueryState
                            isLoading={isLoading}
                            error={isError ? error : null}
                            isEmpty={!isLoading && !isError && watches.length === 0}
                            emptyText="По вашим фильтрам ничего не найдено"
                        >
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                                {watches.map((watch) => (
                                    <WatchCards
                                        key={watch.id}
                                        watch={watch}
                                        onAddToCart={handleAddToCart}
                                        isAddingToCart={isAddingToCart}
                                        isAuthenticated={isAuthenticated}
                                    />
                                ))}
                            </div>
                        </QueryState>

                        {/* Пустое состояние — кнопка сброса */}
                        {!isLoading && !isError && watches.length === 0 && (
                            <div className="text-center mt-6">
                                <button
                                    onClick={resetFilters}
                                    className="px-4 py-2 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary text-sm font-semibold rounded-lg transition"
                                >
                                    Сбросить фильтры
                                </button>
                            </div>
                        )}

                        {/* Пагинация */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-8">
                                <button
                                    onClick={() => goToPage(filters.page - 1)}
                                    disabled={filters.page === 1}
                                    className="px-3 py-1.5 border border-watch-border rounded-lg hover:bg-watch-bg-alt transition disabled:opacity-50 disabled:cursor-not-allowed text-sm text-watch-primary"
                                >
                                    ← Назад
                                </button>
                                <span className="px-3 py-1.5 text-sm text-watch-text-muted">
                                    {filters.page} / {totalPages}
                                </span>
                                <button
                                    onClick={() => goToPage(filters.page + 1)}
                                    disabled={filters.page === totalPages}
                                    className="px-3 py-1.5 border border-watch-border rounded-lg hover:bg-watch-bg-alt transition disabled:opacity-50 disabled:cursor-not-allowed text-sm text-watch-primary"
                                >
                                    Вперёд →
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </Container>

            {/* Мобильная панель фильтров */}
            <CatalogMobileFilters
                isOpen={mobileFiltersOpen}
                onClose={() => setMobileFiltersOpen(false)}
                filters={filters}
                onChange={updateFilter}
                onReset={resetFilters}
                brands={brand_catalog}
                countries={countries_catalog}
                mechanisms={mechanisms_catalog}
                genders={genders_catalog}
                styles={styles_catalog}
            />
        </div>
    );
}

// Чипсы активных фильтров
function ActiveFilters({ filters, onChange, onReset }) {
    const active = [
        filters.search && { key: 'search', label: `Поиск: ${filters.search}` },
        filters.brand && { key: 'brand', label: `Бренд: ${filters.brand}` },
        filters.gender && { key: 'gender', label: `Пол: ${filters.gender}` },
        filters.style && { key: 'style', label: `Стиль: ${filters.style}` },
        filters.mechanism && { key: 'mechanism', label: `Механизм: ${filters.mechanism}` },
        filters.country && { key: 'country', label: `Страна: ${filters.country}` },
        filters.price_min && { key: 'price_min', label: `Цена от: ${filters.price_min} ₽` },
        filters.price_max && { key: 'price_max', label: `Цена до: ${filters.price_max} ₽` },
    ].filter(Boolean);

    if (active.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 mb-4">
            {active.map((f) => (
                <button
                    key={f.key}
                    onClick={() => onChange(f.key, '')}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-watch-bg-alt border border-watch-border rounded-full text-xs text-watch-primary hover:bg-watch-border transition"
                >
                    {f.label}
                    <span className="text-watch-text-muted">×</span>
                </button>
            ))}
            <button
                onClick={onReset}
                className="text-xs text-watch-danger hover:underline"
            >
                Сбросить все
            </button>
        </div>
    );
}