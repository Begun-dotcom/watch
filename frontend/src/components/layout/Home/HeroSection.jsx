import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import Container from '../../common/Container';

const HeroSection = () => {
    return (
        <div className="pt-14 w-full relative overflow-hidden md:pt-16 md:h-220">
            <img
                className="absolute inset-0 w-full h-full object-cover"
                src="/logo.jpeg"
                alt=""
                width="2400"
                height="1800"
                loading="eager"
                fetchPriority="high"
                aria-hidden="true"
            />
            {/* Оверлей — поверх фото, под текстом */}
            <div
                className="absolute inset-0 bg-gradient-to-r from-watch-primary/90 via-watch-primary/70 to-watch-primary/40"
                aria-hidden="true"
            />
            <Container className="h-full relative z-10">
                <div className="flex flex-col px-2.5 md:flex-row items-center justify-between gap-6 md:gap-8 h-full py-8 md:py-0">
                    {/* Левая часть — текст */}
                    <div className="flex-1 md:text-left">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-block px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-watch-text-light text-xs sm:text-sm mb-3 md:mb-4">
                                ✨ Новое поступление
                            </div>

                            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-7xl font-bold text-white mb-2 md:mb-3 leading-tight">
                                Элитные часы
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-watch-accent to-watch-accent-light">
                                    для ценителей
                                </span>
                            </h1>

                            <p className="text-watch-text-light text-sm sm:text-base md:text-lg mb-4 md:mb-6 max-w-md mx-auto md:mx-0">
                                Откройте коллекцию премиальных часов от лучших брендов
                            </p>

                            <Link
                                to="/catalog"
                                className="group inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-watch-accent to-watch-accent-hover text-watch-primary text-sm sm:text-base rounded-xl font-semibold hover:shadow-xl transition-all"
                            >
                                В каталог
                                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition" />
                            </Link>
                        </motion.div>
                    </div>

                    {/* Правая часть — статистика */}
                    <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6 w-full md:w-auto">
                        {[
                            { value: '500+', label: 'Моделей' },
                            { value: '50+', label: 'Брендов' },
                            { value: '98%', label: 'Довольны' },
                        ].map((stat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: idx * 0.1 }}
                                className="text-center bg-white/5 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/10 flex-1"
                            >
                                <div className="text-lg sm:text-xl md:text-2xl font-bold text-white">
                                    {stat.value}
                                </div>
                                <div className="text-xs sm:text-sm text-watch-text-light">
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </Container>
        </div>
    );
};

export default HeroSection;