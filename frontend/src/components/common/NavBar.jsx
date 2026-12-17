import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MagnifyingGlassIcon,
    ShoppingBagIcon,
    Bars3Icon,
    XMarkIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { FiUser } from 'react-icons/fi';
import Container from './Container';
import { toggleCart } from '../../store/slices/cartSlice';

const navLinks = [
    { name: 'Главная', path: '/' },
    { name: 'Каталог', path: '/catalog' },
    { name: 'О нас', path: '/about' },
    { name: 'Контакты', path: '/contacts' },
];

const Header = ({ isAuthenticated, user, onLogout }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { totalQuantity } = useSelector((state) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location]);

    const handleLogout = () => {
        onLogout();
        setIsUserMenuOpen(false);
        setTimeout(() => navigate('/'), 0);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/catalog?search=${searchQuery}`);
            setSearchQuery('');
        }
    };

    return (
        <header
            className={`h-14 md:h-16  fixed top-0 w-full z-50 transition-all duration-300 border-b border-watch-border-dark ${
                isScrolled
                    ? 'bg-watch-surface/95 backdrop-blur-md shadow-lg'
                    : 'bg-watch-surface/80 backdrop-blur-sm'
            }`}
        >
            <Container>
                <div className="flex items-center justify-between h-full">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 group flex-shrink-0">
                        <div className="text-2xl sm:text-3xl transform group-hover:rotate-12 transition-transform duration-300">
                            ⌚
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg sm:text-xl lg:text-2xl font-bold text-watch-primary leading-tight">
                                LuxeWatch
                            </span>
                            <span className="hidden xs:block text-[8px] sm:text-[10px] text-watch-text-muted tracking-widest uppercase leading-tight">
                                Time of luxury
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative group ${
                                    location.pathname === link.path
                                        ? 'text-watch-accent-dark'
                                        : 'text-watch-primary hover:text-watch-accent-dark'
                                }`}
                            >
                                {link.name}
                                {location.pathname === link.path && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-watch-accent"
                                        transition={{ duration: 0.3 }}
                                    />
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
                        {/* Search — только desktop */}
                        <form
                            onSubmit={handleSearch}
                            className="hidden lg:flex items-center bg-watch-bg-alt rounded-full px-3 py-1.5 focus-within:ring-2 focus-within:ring-watch-accent transition-all"
                        >
                            <input
                                type="text"
                                placeholder="Поиск..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent outline-none text-sm w-28 xl:w-40 text-watch-primary placeholder:text-watch-text-muted"
                            />
                            <button type="submit" className="text-watch-text-muted hover:text-watch-accent-dark transition">
                                <MagnifyingGlassIcon className="w-4 h-4" />
                            </button>
                        </form>

                        {/* Cart — всегда */}
                        <button
                            onClick={() => dispatch(toggleCart())}
                            className="relative p-1.5 sm:p-2 hover:bg-watch-bg-alt rounded-full transition-colors"
                            aria-label="Корзина"
                        >
                            <ShoppingBagIcon className="w-5 h-5 text-watch-primary" />
                            {totalQuantity > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute -top-0.5 -right-0.5 bg-watch-accent text-watch-primary text-[9px] sm:text-[10px] font-bold rounded-full w-3.5 h-3.5 sm:w-4 sm:h-4 flex items-center justify-center"
                                >
                                    {totalQuantity}
                                </motion.span>
                            )}
                        </button>

                        {/* User — ВСЕГДА видна (мобильный, планшет, десктоп) */}
                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="flex items-center p-1 hover:bg-watch-bg-alt rounded-full transition-colors"
                                    aria-label="Профиль"
                                >
                                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-watch-primary rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm">
                                        {user?.email?.[0]?.toUpperCase() || 'U'}
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {isUserMenuOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute right-0 mt-2 w-56 bg-watch-surface rounded-xl shadow-xl py-2 border border-watch-border overflow-hidden z-50"
                                        >
                                            <div className="px-4 py-3 border-b border-watch-border">
                                                <p className="font-semibold text-watch-primary truncate">
                                                    {user?.name || user?.email}
                                                </p>
                                                <p className="text-xs text-watch-text-muted">
                                                    {user?.role === 'admin' ? 'Администратор' : 'Клиент'}
                                                </p>
                                            </div>

                                            <Link
                                                to="/profile"
                                                className="flex items-center gap-3 px-4 py-2.5 hover:bg-watch-bg-alt transition-colors text-watch-primary"
                                                onClick={() => setIsUserMenuOpen(false)}
                                            >
                                                <UserCircleIcon className="w-5 h-5 text-watch-text-muted" />
                                                <span>Профиль</span>
                                            </Link>

                                            {user?.isAdmin && (
                                                <Link
                                                    to="/admin"
                                                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-watch-bg-alt transition-colors text-watch-primary"
                                                    onClick={() => setIsUserMenuOpen(false)}
                                                >
                                                    <Cog6ToothIcon className="w-5 h-5 text-watch-text-muted" />
                                                    <span>Админ панель</span>
                                                </Link>
                                            )}

                                            <div className="border-t border-watch-border mt-1 pt-1">
                                                <button
                                                    onClick={handleLogout}
                                                    className="flex items-center gap-3 w-full px-4 py-2.5 text-watch-danger hover:bg-red-50 transition-colors"
                                                >
                                                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                                                    <span>Выйти</span>
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="p-2 hover:bg-watch-bg-alt rounded-full transition-colors text-watch-primary hover:text-watch-accent-dark"
                                aria-label="Войти в аккаунт"
                            >
                                <FiUser className="w-5 h-5" />
                            </Link>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden p-1.5 sm:p-2 hover:bg-watch-bg-alt rounded-full transition-colors text-watch-primary"
                            aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
                        >
                            {isMobileMenuOpen ? (
                                <XMarkIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                            ) : (
                                <Bars3Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="lg:hidden mt-2 pt-4 border-t border-watch-border overflow-hidden bg-watch-surface/95 rounded-b-xl shadow-lg"
                        >
                            <div className="flex flex-col space-y-1 pb-4">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className={`px-4 py-3 rounded-lg transition-colors ${
                                            location.pathname === link.path
                                                ? 'bg-watch-bg-alt text-watch-accent-dark font-medium'
                                                : 'text-watch-primary hover:bg-watch-bg-alt'
                                        }`}
                                    >
                                        {link.name}
                                    </Link>
                                ))}

                                <form
                                    onSubmit={handleSearch}
                                    className="flex items-center bg-watch-bg-alt rounded-lg px-4 py-2.5 mx-4 mt-2"
                                >
                                    <input
                                        type="text"
                                        placeholder="Поиск..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="bg-transparent outline-none text-sm flex-1 text-watch-primary placeholder:text-watch-text-muted"
                                    />
                                    <button type="submit">
                                        <MagnifyingGlassIcon className="w-5 h-5 text-watch-text-muted" />
                                    </button>
                                </form>

                                {!isAuthenticated && (
                                    <div className="flex flex-col space-y-2 mt-2 px-4">
                                        <Link
                                            to="/login"
                                            className="text-center px-4 py-2.5 text-watch-primary border border-watch-border hover:bg-watch-bg-alt rounded-lg transition-colors"
                                        >
                                            Войти
                                        </Link>
                                        <Link
                                            to="/register"
                                            className="text-center px-4 py-2.5 bg-watch-accent hover:bg-watch-accent-hover text-watch-primary font-semibold rounded-lg transition-all"
                                        >
                                            Регистрация
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Container>
        </header>
    );
};

export default Header;