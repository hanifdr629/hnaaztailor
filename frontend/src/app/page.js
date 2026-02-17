'use client'

import Hero from '../components/Hero'
import Navbar from '../components/Navbar'
import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, Instagram, Facebook, Twitter, MessageCircle, Music } from 'lucide-react'

export default function Home() {
    const [settings, setSettings] = useState({
        shop_name: 'H. Naaz Tailor',
        shop_phone: '+92 300 1234567',
        shop_email: 'info@hnaaztailor.com'
    })

    useEffect(() => {
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`).then(res => {
            if (res.data) setSettings(res.data)
        })
    }, [])

    return (
        <main className="min-h-screen bg-black text-white">
            <Navbar />
            <Hero />

            {/* Short About Section */}
            <section className="py-32 px-4 md:px-20 bg-zinc-950 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px] -ml-48 -mt-48"></div>
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                        <h2 className="text-4xl md:text-6xl font-serif font-bold mb-8 leading-tight italic tracking-tighter">
                            Mastery in <span className="text-primary">Every Stitch</span>
                        </h2>
                        <p className="text-gray-400 mb-10 leading-relaxed text-lg">
                            At {settings.shop_name}, we believe that clothing is an extension of your personality. With decades of experience, we blend traditional craftsmanship with modern trends to create garments that fit you perfectly.
                        </p>
                        <div className="grid grid-cols-2 gap-8 mb-10">
                            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 group hover:border-primary/30 transition-all">
                                <h3 className="text-3xl font-black text-primary mb-2 italic">15+</h3>
                                <p className="text-xs text-gray-500 uppercase font-black tracking-widest">Years of Craft</p>
                            </div>
                            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 group hover:border-primary/30 transition-all">
                                <h3 className="text-3xl font-black text-primary mb-2 italic">5k+</h3>
                                <p className="text-xs text-gray-500 uppercase font-black tracking-widest">Elite Clients</p>
                            </div>
                        </div>
                        <Link href="/gallery" className="inline-block px-10 py-5 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-2xl hover:scale-105 transition-all shadow-xl shadow-primary/20">
                            Start Your Order
                        </Link>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative aspect-[4/5] rounded-[4rem] overflow-hidden border border-white/10 group">
                        <div
                            className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-[2s]"
                            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1598554271383-6cc99684126c?q=80&w=2070&auto=format&fit=crop')" }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
                    </motion.div>
                </div>
            </section>

            {/* Premium Footer */}
            <footer className="py-20 px-4 md:px-20 bg-black border-t border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                        <div className="col-span-1 md:col-span-2 space-y-8">
                            <h2 className="text-4xl font-serif font-bold text-primary italic tracking-tighter">{settings.shop_name}</h2>
                            <p className="text-gray-500 max-w-sm text-sm font-medium leading-relaxed">
                                Redefining bespoke tailoring with a blend of heritage and modern luxury. Your vision, our precision.
                            </p>
                            <div className="flex gap-4">
                                {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/5 rounded-2xl hover:bg-primary hover:text-black transition-all border border-white/5"><Instagram size={20} /></a>}
                                {settings.facebook_url && <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/5 rounded-2xl hover:bg-primary hover:text-black transition-all border border-white/5"><Facebook size={20} /></a>}
                                {settings.twitter_url && <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/5 rounded-2xl hover:bg-primary hover:text-black transition-all border border-white/5"><Twitter size={20} /></a>}
                                {settings.tiktok_url && <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/5 rounded-2xl hover:bg-primary hover:text-black transition-all border border-white/5"><Music size={20} /></a>}
                                {settings.whatsapp_num && <a href={`https://wa.me/${settings.whatsapp_num}`} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/5 rounded-2xl hover:bg-primary hover:text-black transition-all border border-white/5"><MessageCircle size={20} /></a>}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-gray-400">Navigation</h4>
                            <ul className="space-y-4 text-sm font-bold">
                                <li><Link href="/gallery" className="text-gray-500 hover:text-primary transition-colors">Our Gallery</Link></li>
                                <li><Link href="/about" className="text-gray-500 hover:text-primary transition-colors">About Our Mastery</Link></li>
                                <li><Link href="/order" className="text-gray-500 hover:text-primary transition-colors">Book a Stitch</Link></li>
                                <li><Link href="/login" className="text-gray-500 hover:text-primary transition-colors">Member Access</Link></li>
                                <li><Link href="/dashboard" className="text-gray-500 hover:text-primary transition-colors">Order Tracker</Link></li>
                            </ul>
                        </div>
                        <div className="space-y-6">
                            <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-gray-400">Connect</h4>
                            <ul className="space-y-6">
                                <li className="flex items-center gap-4 group">
                                    <div className="p-3 bg-primary/10 rounded-xl text-primary"><Phone size={18} /></div>
                                    <span className="text-sm font-bold text-gray-400 group-hover:text-white transition-colors">{settings.shop_phone}</span>
                                </li>
                                <li className="flex items-center gap-4 group">
                                    <div className="p-3 bg-primary/10 rounded-xl text-primary"><Mail size={18} /></div>
                                    <span className="text-sm font-bold text-gray-400 group-hover:text-white transition-colors">{settings.shop_email}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                        <p className="text-[10px] uppercase font-black tracking-widest text-zinc-600">
                            © 2024 {settings.shop_name}. Modern Bespoke Solutions.
                        </p>
                        <div className="flex gap-8 text-[10px] uppercase font-black tracking-widest text-zinc-600">
                            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-primary transition-colors">Terms of Craft</a>
                        </div>
                    </div>
                </div>
            </footer>
        </main>
    )
}


