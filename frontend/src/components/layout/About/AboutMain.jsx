import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, ShieldCheck, Truck, Heart, Clock, Users } from 'lucide-react';
import Container from '../../common/Container';

const VALUES = [
    {
        icon: Award,
        title: 'Подлинность',
        description: 'Каждая модель проходит проверку подлинности и сертификацию. Мы работаем только с официальными поставщиками.',
    },
    {
        icon: ShieldCheck,
        title: 'Гарантия',
        description: 'Официальная гарантия 2 года на все часы. Сервисное обслуживание у авторизованных партнёров.',
    },
    {
        icon: Truck,
        title: 'Доставка',
        description: 'Бесплатная доставка от 5000 ₽ по всей России. Курьер, почта или самовывоз из шоурума.',
    },
    {
        icon: Heart,
        title: 'Забота',
        description: 'Персональный менеджер поможет с выбором и ответит на все вопросы о коллекции.',
    },
];

const STATS = [
    { value: '500+', label: 'Моделей в каталоге' },
    { value: '50+', label: 'Брендов мира' },
    { value: '10 000+', label: 'Довольных клиентов' },
    { value: '7 лет', label: 'На рынке' },
];

const TEAM = [
    { name: 'Александр', role: 'Основатель', initial: 'А' },
    { name: 'Мария', role: 'Эксперт по часам', initial: 'М' },
    { name: 'Дмитрий', role: 'Сервисный инженер', initial: 'Д' },
];

export default function AboutMain() {
    return (
        <div className="min-h-dvh bg-watch-bg pt-14 md:pt-16">
            {/* Hero */}
            <section className="relative overflow-hidden bg-watch-primary py-16 md:py-24">
                <div
                    className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-watch-accent/20 blur-3xl pointer-events-none"
                    aria-hidden="true"
                />
                <Container className="relative text-center px-2.5">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-watch-text-light text-xs md:text-sm uppercase tracking-widest mb-3"
                    >
                        О компании
                    </motion.p>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-3xl mx-auto"
                    >
                        Мы помогаем выбирать часы, которые говорят за вас
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-watch-text-light text-base md:text-lg mt-4 md:mt-6 max-w-2xl mx-auto"
                    >
                        LuxeWatch — это кураторская коллекция премиальных часов от лучших мировых брендов. Мы верим, что часы — это не просто аксессуар, а продолжение характера.
                    </motion.p>
                </Container>
            </section>

            {/* Ценности */}
            <section className="py-12 md:py-16">
                <Container className="px-2.5">
                    <div className="text-center mb-8 md:mb-12">
                        <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-watch-primary">
                            Наши принципы
                        </h2>
                        <p className="text-watch-text-muted mt-2 max-w-xl mx-auto">
                            Четыре вещи, на которых держится LuxeWatch
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {VALUES.map((v, idx) => {
                            const Icon = v.icon;
                            return (
                                <motion.div
                                    key={v.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                                    className="bg-watch-surface rounded-2xl border border-watch-border p-5 md:p-6 hover:shadow-lg transition"
                                >
                                    <div className="w-12 h-12 rounded-full bg-watch-accent/10 text-watch-accent-dark flex items-center justify-center mb-4">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-serif text-lg font-bold text-watch-primary mb-2">
                                        {v.title}
                                    </h3>
                                    <p className="text-sm text-watch-text-muted leading-relaxed">
                                        {v.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </Container>
            </section>

            {/* Статистика */}
            <section className="py-12 md:py-16 bg-watch-bg-alt">
                <Container className="px-2.5">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        {STATS.map((s) => (
                            <div key={s.label} className="text-center">
                                <p className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-watch-primary">
                                    {s.value}
                                </p>
                                <p className="text-sm text-watch-text-muted mt-1">
                                    {s.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>

            {/* История */}
            <section className="py-12 md:py-16">
                <Container className="px-2.5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                        <div>
                            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-watch-primary mb-4">
                                История LuxeWatch
                            </h2>
                            <div className="space-y-4 text-watch-text-muted leading-relaxed">
                                <p>
                                    Всё началось в 2017 году с небольшого шоурума в Москве. Мы хотели создать место, где можно не просто купить часы, а понять их — историю, механизм, характер.
                                </p>
                                <p>
                                    Сегодня LuxeWatch — это более 500 моделей от 50 брендов, собственный сервисный центр и команда экспертов, которые любят часы так же, как вы.
                                </p>
                                <p>
                                    Мы не продаём «просто аксессуары». Мы помогаем найти часы, которые станут частью вашей истории.
                                </p>
                            </div>
                            <Link
                                to="/catalog"
                                className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-full transition hover:shadow-lg"
                            >
                                Смотреть коллекцию
                                <Clock className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Декоративный блок */}
                        <div className="relative">
                            <div className="aspect-square rounded-2xl bg-watch-primary overflow-hidden flex items-center justify-center relative">
                                <div
                                    className="absolute inset-0 bg-gradient-to-br from-watch-accent/20 to-transparent"
                                    aria-hidden="true"
                                />
                                <span className="font-serif text-[120px] md:text-[180px] text-watch-accent/30 select-none">
                                    ⌚
                                </span>
                            </div>
                        </div>
                    </div>
                </Container>
            </section>

            {/* Команда */}
            <section className="py-12 md:py-16 bg-watch-bg-alt">
                <Container className="px-2.5">
                    <div className="text-center mb-8 md:mb-12">
                        <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-watch-primary">
                            Команда
                        </h2>
                        <p className="text-watch-text-muted mt-2 max-w-xl mx-auto">
                            Люди, которые знают о часах всё
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
                        {TEAM.map((member) => (
                            <div key={member.name} className="text-center">
                                <div className="w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full bg-watch-accent text-watch-primary flex items-center justify-center font-serif text-2xl md:text-3xl font-bold mb-4 shadow-md">
                                    {member.initial}
                                </div>
                                <p className="font-serif text-lg font-bold text-watch-primary">
                                    {member.name}
                                </p>
                                <p className="text-sm text-watch-text-muted">
                                    {member.role}
                                </p>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>

            {/* CTA */}
            <section className="py-12 md:py-16">
                <Container className="px-2.5">
                    <div className="bg-watch-primary rounded-2xl p-8 md:p-12 text-center relative overflow-hidden">
                        <div
                            className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-watch-accent/20 blur-3xl pointer-events-none"
                            aria-hidden="true"
                        />
                        <div className="relative">
                            <Users className="w-10 h-10 text-watch-accent mx-auto mb-4" />
                            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3">
                                Готовы найти свои часы?
                            </h2>
                            <p className="text-watch-text-light max-w-xl mx-auto mb-6">
                                Откройте коллекцию или свяжитесь с нами — поможем выбрать.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Link
                                    to="/catalog"
                                    className="px-6 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-full transition"
                                >
                                    В каталог
                                </Link>
                                <Link
                                    to="/contacts"
                                    className="px-6 py-3 border border-watch-text-light/30 text-white hover:bg-white/10 font-semibold rounded-full transition"
                                >
                                    Связаться
                                </Link>
                            </div>
                        </div>
                    </div>
                </Container>
            </section>
        </div>
    );
}