import { useState, useEffect } from 'react';
import Container from '../../common/Container';
import WatchCards from '../../watch/WatchCards';
import { useAddToCart } from '../../../hooks/useAddToCart';
import { watchApi } from '../../../api/watches';
import QueryState from '../../common/QueryState';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';


const PER_PAGE = 4;

function News({ isAuthenticated }) {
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
        queryKey: ['news', activeTab],
        queryFn: ({ pageParam = 1 }) =>
            watchApi.getNews({ type: activeTab, page: pageParam, limit: PER_PAGE }),
        getNextPageParam: (lastPage, allPages) => {
            const loaded = allPages.length * PER_PAGE;
            return loaded < (lastPage?.total ?? 0) ? allPages.length + 1 : undefined;
        },
        initialPageParam: 1,
        staleTime: 5 * 60 * 1000,
        retry: 3,
        refetchOnWindowFocus: true,
    });

    // Все загруженные товары (склеиваем страницы)
    const news = data?.pages.flatMap((p) => p.items ?? []) ?? [];
    const total = data?.pages[0]?.total ?? 0;
    const totalPages = Math.ceil(total / PER_PAGE);
    
    return (
        <div className="w-full bg-watch-bg">
            <Container className="py-10 md:py-14">
                {/* Заголовок + табы */}
                <div className="mb-6 md:mb-8 text-center">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[50px] font-medium uppercase tracking-wide text-watch-primary pb-2 leading-tight">
                        Новинки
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
                    <QueryState isLoading={isLoading} error={error} isEmpty={news.length === 0}>
                        <div className="px-2.5 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                            {news.map((watch) => (
                                <WatchCards key={watch.id} watch={watch} isAuthenticated={isAuthenticated} onAddToCart={handleAddToCart} isAddingToCart={isAddingToCart} />
                            ))}
                        </div>
                    </QueryState>

                    {!isLoading && !error && hasNextPage && (
                        <div className="mt-6 flex justify-center">
                            <button
                                onClick={() => fetchNextPage()}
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

export default News;
