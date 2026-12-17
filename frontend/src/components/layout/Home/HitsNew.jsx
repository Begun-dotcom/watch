import { useState } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import Container from '../../common/Container';
import { watchApi } from '../../../api/watches';
import WatchCards from '../../watch/WatchCards';
import { useAddToCart } from '../../../hooks/useAddToCart';
import QueryState from '../../common/QueryState';

const PER_PAGE = 4;

export default function HitsNews({ isAuthenticated }) {
    const [activeTab, setActiveTab] = useState('all');
    const { handleAddToCart, isAddingToCart } = useAddToCart(isAuthenticated);

    const { data: genders = [], isLoading: gendersLoading } = useQuery({
        queryKey: ['genders'],
        queryFn: async () => {
            const response = await watchApi.getGenders();
            return response || [];
        },
    });

    const {
        data,
        isLoading,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ['hits', activeTab],
        queryFn: async ({ pageParam = 1 }) =>
            await watchApi.getHits({ type: activeTab, page: pageParam, limit: PER_PAGE }),
        getNextPageParam: (lastPage, allPages) => {
            const loaded = allPages.reduce((sum, p) => sum + (p.items?.length ?? 0), 0);
            const total = lastPage?.total ?? 0;
            return loaded < total ? allPages.length + 1 : undefined;
        },
        initialPageParam: 1,
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: true,
    });

    const hits = data?.pages.flatMap((p) => p.items ?? []) ?? [];

    return (
        <div className="w-full bg-watch-bg">
            <Container className="pt-10 md:pt-14">
                {/* Заголовок + табы */}
                <div className="mb-6 md:mb-8 text-center">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[50px] font-medium uppercase tracking-wide text-watch-primary pb-2 leading-tight">
                        Хиты
                    </h2>

                    <div className="inline-flex max-w-full p-1">
                        <div className="flex bg-watch-bg-alt rounded-lg p-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {/* Статичная кнопка «Все» */}
                            <button
                                onClick={() => setActiveTab('all')}
                                className={`px-3 sm:px-4 md:px-6 py-1.5 text-xs sm:text-sm md:text-base lg:text-[14px] font-semibold transition whitespace-nowrap ${
                                    activeTab === 'all'
                                        ? 'bg-watch-primary shadow-sm text-white'
                                        : 'text-watch-primary hover:text-watch-text-muted border border-watch-primary'
                                }`}
                            >
                                Все
                            </button>

                            {/* Скелетон, пока грузятся гендеры */}
                            {gendersLoading ? (
                                <>
                                    <div className="h-8 w-24 bg-watch-bg border border-watch-border rounded animate-pulse" />
                                    <div className="h-8 w-24 bg-watch-bg border border-watch-border rounded animate-pulse ml-1" />
                                </>
                            ) : (
                                genders.map((gender) => (
                                    <button
                                        key={gender.id}
                                        onClick={() => setActiveTab(gender.name)}
                                        className={`px-3 sm:px-4 md:px-6 py-1.5 text-xs sm:text-sm md:text-base lg:text-[14px] font-semibold transition whitespace-nowrap ${
                                            activeTab === gender.name
                                                ? 'bg-watch-primary shadow-sm text-white'
                                                : 'text-watch-primary hover:text-watch-text-muted border border-watch-primary'
                                        }`}
                                    >
                                        {gender.name}
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Сетка товаров */}
                <div className="relative">
                    <QueryState
                        isLoading={isLoading}
                        error={error}
                        isEmpty={!isLoading && !error && hits.length === 0}
                    >
                        <div className="px-2.5 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                            {hits.map((watch) => (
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

                    {/* «Показать ещё» */}
                    {!isLoading && !error && hasNextPage && (
                        <div className="mt-6 flex justify-center">
                            <button
                                onClick={() => fetchNextPage().catch(console.error)}
                                disabled={isFetchingNextPage}
                                className="px-6 py-2.5 bg-watch-bg-alt hover:bg-watch-border text-watch-primary text-sm font-medium rounded-xl transition disabled:opacity-50"
                            >
                                {isFetchingNextPage ? 'Загрузка...' : 'Показать ещё'}
                            </button>
                        </div>
                    )}
                </div>
            </Container>
        </div>
    );
}