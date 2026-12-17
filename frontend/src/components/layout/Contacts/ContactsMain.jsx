import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import Container from '../../common/Container';

const CONTACTS = [
    {
        icon: Phone,
        title: 'Телефон',
        value: '+7 (999) 123-45-67',
        href: 'tel:+79991234567',
        note: 'Ежедневно с 10:00 до 21:00',
    },
    {
        icon: Mail,
        title: 'Email',
        value: 'info@luxewatch.com',
        href: 'mailto:info@luxewatch.com',
        note: 'Ответим в течение 24 часов',
    },
    {
        icon: MapPin,
        title: 'Шоурум',
        value: 'Москва, ул. Тверская, 15',
        href: 'https://yandex.ru/maps/?text=Москва, Тверская 15',
        note: 'Ежедневно с 10:00 до 21:00',
    },
];

const SCHEDULE = [
    { day: 'Понедельник — Пятница', hours: '10:00 — 21:00' },
    { day: 'Суббота', hours: '11:00 — 20:00' },
    { day: 'Воскресенье', hours: '12:00 — 18:00' },
];

export default function Contacts() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
    });
    const [isSent, setIsSent] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // TODO: заменить на реальный запрос к API
            // await contactAPI.send(formData);
            await new Promise((r) => setTimeout(r, 800));   // имитация
            setIsSent(true);
            setFormData({ name: '', email: '', message: '' });
        } catch (error) {
            console.error('Ошибка отправки:', error);
            alert('❌ Не удалось отправить сообщение');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-dvh bg-watch-bg pt-14 md:pt-16">
            {/* Hero */}
            <section className="relative overflow-hidden bg-watch-primary py-12 md:py-16">
                <div
                    className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-watch-accent/20 blur-3xl pointer-events-none"
                    aria-hidden="true"
                />
                <Container className="relative text-center">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-watch-text-light text-xs md:text-sm uppercase tracking-widest mb-3"
                    >
                        Связаться с нами
                    </motion.p>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight"
                    >
                        Мы всегда на связи
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-watch-text-light text-base md:text-lg mt-4 max-w-xl mx-auto"
                    >
                        Поможем с выбором, ответим на вопросы о коллекции, запишем на примерку в шоурум.
                    </motion.p>
                </Container>
            </section>

            <Container className="px-2.5 py-10 md:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                    {/* Контактная информация */}
                    <div className="space-y-4">
                        {CONTACTS.map((c) => {
                            const Icon = c.icon;
                            return (
                                <a
                                    key={c.title}
                                    href={c.href}
                                    target={c.href.startsWith('http') ? '_blank' : undefined}
                                    rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                    className="block bg-watch-surface border border-watch-border rounded-2xl p-5 hover:shadow-lg transition group"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="w-11 h-11 rounded-full bg-watch-accent/10 text-watch-accent-dark flex items-center justify-center flex-shrink-0 group-hover:bg-watch-accent group-hover:text-watch-primary transition">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-watch-text-muted uppercase tracking-wider mb-1">
                                                {c.title}
                                            </p>
                                            <p className="font-medium text-watch-primary">
                                                {c.value}
                                            </p>
                                            <p className="text-xs text-watch-text-muted mt-1">
                                                {c.note}
                                            </p>
                                        </div>
                                    </div>
                                </a>
                            );
                        })}

                        {/* Часы работы */}
                        <div className="bg-watch-bg-alt border border-watch-border rounded-2xl p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <Clock className="w-4 h-4 text-watch-accent-dark" />
                                <h3 className="font-serif text-sm font-semibold text-watch-primary">
                                    Часы работы
                                </h3>
                            </div>
                            <ul className="space-y-1 text-sm">
                                {SCHEDULE.map((s) => (
                                    <li key={s.day} className="flex justify-between text-watch-text-muted">
                                        <span>{s.day}</span>
                                        <span className="text-watch-primary font-medium">{s.hours}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Форма */}
                    <div className="lg:col-span-2">
                        <div className="bg-watch-surface border border-watch-border rounded-2xl p-6 md:p-8">
                            <h2 className="font-serif text-xl md:text-2xl font-bold text-watch-primary mb-1">
                                Напишите нам
                            </h2>
                            <p className="text-sm text-watch-text-muted mb-6">
                                Заполните форму — ответим в течение 24 часов
                            </p>

                            {isSent ? (
                                <div className="text-center py-10">
                                    <div className="w-16 h-16 rounded-full bg-watch-success/10 text-watch-success flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="w-8 h-8" />
                                    </div>
                                    <h3 className="font-serif text-lg font-bold text-watch-primary mb-2">
                                        Сообщение отправлено
                                    </h3>
                                    <p className="text-sm text-watch-text-muted mb-4">
                                        Мы свяжемся с вами в ближайшее время.
                                    </p>
                                    <button
                                        onClick={() => setIsSent(false)}
                                        className="px-4 py-2 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary text-sm font-semibold rounded-lg transition"
                                    >
                                        Отправить ещё
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">
                                                Имя
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                                placeholder="Как к вам обращаться"
                                                className="w-full px-4 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-watch-primary mb-1">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                placeholder="example@mail.ru"
                                                className="w-full px-4 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-watch-primary mb-1">
                                            Сообщение
                                        </label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            rows="5"
                                            placeholder="Расскажите, что вас интересует..."
                                            className="w-full px-4 py-2.5 border border-watch-border rounded-lg bg-watch-surface text-watch-primary placeholder:text-watch-text-muted focus:ring-2 focus:ring-watch-accent focus:border-watch-accent outline-none transition resize-none"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Send className="w-4 h-4" />
                                        {isLoading ? 'Отправка...' : 'Отправить'}
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Карта-заглушка */}
                        <div className="mt-6 rounded-2xl overflow-hidden border border-watch-border bg-watch-bg-alt h-64 md:h-80 flex items-center justify-center relative">
                            <div
                                className="absolute inset-0 bg-gradient-to-br from-watch-bg-alt to-watch-bg"
                                aria-hidden="true"
                            />
                            <div className="relative text-center">
                                <MapPin className="w-10 h-10 text-watch-accent mx-auto mb-2" />
                                <p className="font-serif text-lg font-bold text-watch-primary">
                                    Шоурум LuxeWatch
                                </p>
                                <p className="text-sm text-watch-text-muted">
                                    Москва, ул. Тверская, 15
                                </p>
                                <a
                                    href="https://yandex.ru/maps/?text=Москва, Тверская 15"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block mt-3 text-sm text-watch-accent-dark hover:text-watch-accent transition"
                                >
                                    Открыть на карте →
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
}