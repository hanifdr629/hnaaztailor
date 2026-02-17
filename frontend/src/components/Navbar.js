'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Menu, X, ShoppingBag, User, ChevronRight, Sun, Moon, ArrowLeft, History, Home, Scissors, Phone, Bell, Info } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter, usePathname } from 'next/navigation'
import axios from 'axios'

export default function Navbar() {
    const router = useRouter()
    const pathname = usePathname()
    const [isOpen, setIsOpen] = useState(false)
    const [theme, setTheme] = useState('dark')
    const [shopName, setShopName] = useState('H. Naaz Tailor')
    const [logoUrl, setLogoUrl] = useState('')
    const [user, setUser] = useState(null)
    const [notifCount, setNotifCount] = useState(0)

    useEffect(() => {
        // Theme initialization
        const savedTheme = localStorage.getItem('theme') || 'dark'
        setTheme(savedTheme)
        document.documentElement.classList.toggle('light-mode', savedTheme === 'light')

        let notifInterval
        let settingsInterval

        // User session handling
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser)
            setUser(parsedUser)
            fetchNotifications(parsedUser.id)

            // Poll for notifications
            notifInterval = setInterval(() => fetchNotifications(parsedUser.id), 10000)
        }

        // Shop name fetch & Polling
        const fetchSettings = () => {
            axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php?t=${Date.now()}`).then(res => {
                if (res.data) {
                    if (res.data.shop_name) setShopName(res.data.shop_name)
                    if (res.data.logo_url) setLogoUrl(res.data.logo_url)
                }
            })
        }
        fetchSettings()
        settingsInterval = setInterval(fetchSettings, 10000) // update every 10s

        const handleNotifUpdate = () => {
            if (user) fetchNotifications(user.id)
        }
        window.addEventListener('notificationsUpdated', handleNotifUpdate)

        return () => {
            if (notifInterval) clearInterval(notifInterval)
            if (settingsInterval) clearInterval(settingsInterval)
            window.removeEventListener('notificationsUpdated', handleNotifUpdate)
        }
    }, [])

    const fetchNotifications = async (userId) => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/notifications.php?user_id=${userId}`)
            const unread = res.data.filter(n => !n.is_read).length
            setNotifCount(unread)
        } catch (e) { }
    }

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark'
        setTheme(newTheme)
        localStorage.setItem('theme', newTheme)
        document.documentElement.classList.toggle('light-mode', newTheme === 'light')
    }

    const navLinks = [
        { name: 'Home', href: '/', icon: <Home size={20} /> },
        { name: 'Order History', href: '/dashboard', icon: <History size={20} /> },
        { name: 'Order Stitching', href: '/order', icon: <Scissors size={20} /> },
        { name: 'Gallery', href: '/gallery', icon: <ShoppingBag size={20} /> },
        { name: 'About Us', href: '/about', icon: <Info size={20} /> },
        { name: 'Contact Us', href: '/contact', icon: <Phone size={20} /> },
    ]

    return (
        <>
            <nav className="fixed w-full z-50 top-0 start-0 border-b border-white/5 bg-black/90 backdrop-blur-xl shadow-2xl transition-all duration-500">
                <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4 md:px-8">
                    {/* Left: Back Button & Logo */}
                    <div className="flex items-center gap-4">
                        {pathname !== '/' && (
                            <button
                                onClick={() => router.back()}
                                className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-primary transition-all active:scale-90"
                            >
                                <ArrowLeft size={22} />
                            </button>
                        )}
                        <Link href="/" className="flex items-center space-x-3 rtl:space-x-reverse group">
                            {logoUrl && (
                                <img src={logoUrl} className="h-10 w-auto object-contain" alt={shopName} />
                            )}
                            <span className="self-center text-xl md:text-2xl font-serif font-bold whitespace-nowrap text-primary group-hover:brightness-110 transition-all">
                                {shopName}
                            </span>
                        </Link>
                    </div>

                    {/* Right Side Icons & Toggle */}
                    <div className="flex space-x-3 rtl:space-x-reverse items-center gap-4">
                        <div className="hidden md:flex items-center gap-6 mr-6">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`text-sm font-medium transition-all hover:text-primary ${pathname === link.href ? 'text-primary' : 'text-gray-400'}`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>

                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-gray-400 hover:text-primary border border-white/5"
                        >
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>

                        <Link href="/dashboard" className="relative p-2 rounded-xl bg-white/5 border border-white/5 text-gray-400 hover:text-primary transition-all">
                            <Bell size={18} />
                            {notifCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-black text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                                    {notifCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <Link href="/dashboard" className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-black transition-all">
                                <User size={18} />
                            </Link>
                        ) : (
                            <Link href="/login" className="p-2 rounded-xl bg-white/5 border border-white/5 text-gray-400 hover:text-primary transition-all">
                                <User size={18} />
                            </Link>
                        )}

                        <button
                            onClick={() => setIsOpen(true)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-primary border border-white/5 transition-all shadow-lg shadow-primary/5"
                        >
                            <Menu size={22} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 z-[100] h-screen w-80 bg-zinc-950 border-l border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-y-auto"
                        >
                            <div className="p-6 flex items-center justify-between border-b border-white/5">
                                <Link href="/" onClick={() => setIsOpen(false)} className="text-2xl font-serif font-bold text-primary">{shopName}</Link>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 space-y-6">
                                <div className="space-y-1">
                                    <p className="px-4 text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">Main Menu</p>
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            onClick={() => setIsOpen(false)}
                                            className={`flex items-center gap-4 p-4 rounded-2xl transition-all group ${pathname === link.href ? 'bg-primary/10 text-primary border border-primary/20' : 'text-gray-400 hover:bg-white/5 border border-transparent'}`}
                                        >
                                            <span className={`${pathname === link.href ? 'text-primary' : 'text-gray-500 group-hover:text-primary transition-colors'}`}>
                                                {link.icon}
                                            </span>
                                            <span className="font-bold">{link.name}</span>
                                            <ChevronRight size={16} className={`ml-auto opacity-0 group-hover:opacity-100 transition-all ${pathname === link.href ? 'opacity-100' : ''}`} />
                                        </Link>
                                    ))}
                                </div>

                                {user ? (
                                    <div className="p-6 bg-gradient-to-br from-zinc-900 to-black rounded-3xl border border-white/5">
                                        <p className="text-xs text-gray-500 mb-1">Logged in as</p>
                                        <p className="font-bold text-white mb-4">{user.name}</p>
                                        <Link
                                            href="/dashboard"
                                            onClick={() => setIsOpen(false)}
                                            className="block w-full text-center py-3 bg-primary text-black font-bold rounded-xl hover:bg-yellow-500 transition-all"
                                        >
                                            View Dashboard
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="p-6 bg-zinc-900/50 rounded-3xl border border-white/5 text-center">
                                        <p className="text-sm text-gray-400 mb-4">Register to track your orders in real-time</p>
                                        <Link
                                            href="/login"
                                            onClick={() => setIsOpen(false)}
                                            className="block w-full py-3 bg-zinc-800 text-white font-bold rounded-xl hover:bg-zinc-700 transition-all"
                                        >
                                            Sign In / Join
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    )
}

