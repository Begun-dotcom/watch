import { motion } from 'framer-motion';
import {
    TruckIcon,
    ShieldCheckIcon,
    ArrowPathIcon,
    ClockIcon,
} from '@heroicons/react/24/outline';
import Container from '../../common/Container';

const advantages = [
    { icon: TruckIcon, title: 'Бесплатная доставка', description: 'При заказе от 5000₽ доставка по всей России бесплатно', delay: 0 },
    { icon: ShieldCheckIcon, title: 'Гарантия 2 года', description: 'Официальная гарантия на все часы от производителя', delay: 0.1 },
    { icon: ArrowPathIcon, title: 'Возврат 30 дней', description: 'Если часы не подошли — вернём деньги без вопросов', delay: 0.2 },
    { icon: ClockIcon, title: 'Быстрая доставка', description: 'Доставим за 1-3 дня в любой город России', delay: 0.4 },
];

const Advantages = () => {
    return (
        <section className="bg-watch-bg">
            <Container className="pt-10 md:pt-14">
                <div className="text-center mb-8 md:mb-12">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[50px] font-medium uppercase tracking-wide text-watch-primary pb-2 leading-tight">
                        Почему выбирают нас
                    </h2>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-watch-text-muted">
                        Мы заботимся о каждом клиенте
                    </p>
                </div>

                <div className="px-2.5 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
                    {advantages.map((adv, idx) => {
                        const Icon = adv.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: adv.delay }}
                                className="bg-watch-surface rounded-2xl shadow-md hover:shadow-xl transition p-4 sm:p-6 md:p-8 text-center"
                            >
                                <div className="flex justify-center mb-3 md:mb-4">
                                    <div className="p-2.5 md:p-3 rounded-full bg-watch-accent/10 text-watch-accent-dark">
                                        <Icon className="w-6 h-6 md:w-8 md:h-8" />
                                    </div>
                                </div>
                                <h3 className="font-serif text-base sm:text-lg md:text-xl font-bold text-watch-primary mb-2">
                                    {adv.title}
                                </h3>
                                <p className="text-watch-text-muted text-xs sm:text-sm md:text-base">
                                    {adv.description}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </Container>
        </section>
    );
};

export default Advantages;