import { Link } from 'react-router-dom';
import Container from '../../common/Container';

function Sale() {
    return (
        <section className=" bg-watch-primary ">
            <Container className="text-center py-10 md:py-12 border-b border-watch-border-dark">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white mb-2 md:mb-3 leading-tight">
                    Специальное предложение
                </h2>
                <p className="text-watch-text-light text-sm sm:text-base md:text-lg mb-4 md:mb-6 max-w-md mx-auto">
                    Скидка до 30% на коллекцию Autumn 2024
                </p>
                <Link
                    to="/catalog"
                    className="inline-block px-5 sm:px-6 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-full transition hover:shadow-xl"
                >
                    Смотреть
                </Link>
            </Container>
        </section>
    );
}

export default Sale;
