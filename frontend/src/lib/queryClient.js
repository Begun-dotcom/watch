import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    
    defaultOptions: {
        queries: {
            
            retry: (failureCount, error) => {
                // Не повторяем, если ошибка 401 или 403
                if (error?.response?.status === 401 || error?.response?.status === 403) {
                    
                    return false;
                }
                // В остальных случаях — до 2 попыток (или ваше значение)
                return failureCount < 2;
            },
            refetchOnWindowFocus: false,
        },
    },
});