import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from 'react-icons/fa';
import Container from './Container'

const Footer = () => {
    return (
        <footer className="px-2.5 bg-watch-primary text-white pb-6 md:pb-8">
            <Container className="pt-10 md:pt-14">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8 md:mb-12">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center space-x-2 mb-3 md:mb-4">
                            <span className="text-2xl md:text-3xl">⌚</span>
                            <span className="font-serif text-xl md:text-2xl font-bold text-white">
                                LuxeWatch
                            </span>
                        </div>
                        <p className="text-watch-text-light text-sm md:text-base">
                            Премиальные часы для ценителей качества и стиля.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-white">
                            Быстрые ссылки
                        </h3>
                        <ul className="space-y-2">
                            <li><Link to="/catalog" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Каталог</Link></li>
                            <li><Link to="/about" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">О нас</Link></li>
                            <li><Link to="/contacts" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Контакты</Link></li>
                            
                        </ul>
                    </div>

                    {/* Categories */}
                    <div>
                        <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-white">
                            Категории
                        </h3>
                        <ul className="space-y-2">
                            <li><Link to="/catalog?mechanism=Автоматические" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Автоматические</Link></li>
                            <li><Link to="/catalog?mechanism=Кварцевые" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Кварцевые</Link></li>
                            <li><Link to="/catalog?mechanism=Механические" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Механические</Link></li>
                            <li><Link to="/catalog?brand=Rolex" className="text-watch-text-light hover:text-watch-accent transition text-sm md:text-base">Премиум</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4 text-white">
                            Контакты
                        </h3>
                        <ul className="space-y-2 text-watch-text-light text-sm md:text-base">
                            <li>📞 +7 (999) 123-45-67</li>
                            <li>✉️ info@luxewatch.com</li>
                            <li>📍 Москва, ул. Тверская, 15</li>
                        </ul>
                        <div className="flex space-x-4 mt-4">
                            <a href="#" className="text-watch-text-light hover:text-watch-accent transition text-xl" aria-label="Instagram">
                                <FaInstagram />
                            </a>
                            <a href="#" className="text-watch-text-light hover:text-watch-accent transition text-xl" aria-label="Facebook">
                                <FaFacebook />
                            </a>
                            <a href="#" className="text-watch-text-light hover:text-watch-accent transition text-xl" aria-label="Twitter">
                                <FaTwitter />
                            </a>
                            <a href="#" className="text-watch-text-light hover:text-watch-accent transition text-xl" aria-label="YouTube">
                                <FaYoutube />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-watch-border-dark pt-6 md:pt-8 text-center text-watch-text-light text-xs md:text-sm">
                    <p>&copy; 2024 LuxeWatch. Все права защищены.</p>
                </div>
            </Container>
        </footer>
    );
};

export default Footer;