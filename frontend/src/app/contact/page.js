'use client'

import Navbar from '../../components/Navbar'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Contact() {
    const [settings, setSettings] = useState(null)
    const [formData, setFormData] = useState({ name: '', email: '', message: '' })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [success, setSuccess] = useState(false)

    useEffect(() => {
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`).then(res => setSettings(res.data))

        // Auto-fill user info if logged in
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
            const user = JSON.parse(savedUser)
            setFormData(prev => ({ ...prev, name: user.name, email: user.email }))
        }
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            setIsSubmitting(true)
            const savedUser = localStorage.getItem('user')
            const user = savedUser ? JSON.parse(savedUser) : null

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/contact.php`, {
                ...formData,
                user_id: user ? user.id : null
            })

            setSuccess(true)
            setFormData({ ...formData, message: '' }) // Clear message
            setTimeout(() => setSuccess(false), 5000)
        } catch (error) {
            alert("Failed to send message. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="min-h-screen bg-black text-white">
            <Navbar />

            <div className="pt-32 px-4 md:px-20 max-w-7xl mx-auto pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Contact Us</h1>
                    <p className="text-gray-400">Get in touch with us for measurements, appointments, or queries.</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2, duration: 0.6 }}
                        className="space-y-8"
                    >
                        <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 lighting-effect premium-card">
                            <h3 className="text-2xl font-bold mb-6 italic">Contact Information</h3>
                            <div className="space-y-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                                        <Phone size={24} />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase font-black text-gray-500 mb-1">Phone</p>
                                        <p className="text-xl font-bold">{settings?.shop_phone || '+92 300 1234567'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                                        <Mail size={24} />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase font-black text-gray-500 mb-1">Email</p>
                                        <p className="text-xl font-bold">{settings?.shop_email || 'info@hnaaztailor.com'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                                        <MapPin size={24} />
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase font-black text-gray-500 mb-1">Shop Location</p>
                                        <p className="text-xl font-bold leading-tight">{settings?.shop_address || 'Shop #1, Main Market, Lahore, Pakistan'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4, duration: 0.6 }}
                        className="bg-zinc-900 p-10 rounded-3xl border border-zinc-800 premium-card"
                    >
                        <h3 className="text-2xl font-bold mb-8 italic">Send Message</h3>
                        {success ? (
                            <div className="p-6 bg-primary/10 border border-primary/20 text-primary rounded-2xl font-bold text-center animate-bounce">
                                Message sent successfully! We'll get back to you soon.
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-black uppercase text-gray-500 mb-2 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                        placeholder="Your Name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase text-gray-500 mb-2 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                        placeholder="Your Email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase text-gray-500 mb-2 ml-1">Your Message</label>
                                    <textarea
                                        rows="4"
                                        required
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                        placeholder="How can we help you?"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    ></textarea>
                                </div>
                                <button
                                    disabled={isSubmitting}
                                    type="submit"
                                    className="w-full bg-primary text-black font-black uppercase tracking-widest text-xs py-5 rounded-2xl hover:bg-yellow-500 transition-all hover:scale-[1.02] shadow-xl shadow-primary/20 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Sending...' : 'Send Message Now'}
                                </button>
                            </form>
                        )}
                    </motion.div>
                </div>
            </div>
        </main>
    )
}

