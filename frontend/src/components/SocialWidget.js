'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Facebook, Instagram, Twitter, Music, ChevronUp } from 'lucide-react'
import axios from 'axios'

export default function SocialWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [socials, setSocials] = useState([])
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`)
            .then(res => {
                const s = res.data
                if (!s) return

                const list = [
                    {
                        icon: <MessageCircle size={24} />,
                        color: 'bg-green-500',
                        hover: 'hover:bg-green-600',
                        link: s.whatsapp_num ? `https://wa.me/${s.whatsapp_num}` : null,
                        label: 'WhatsApp'
                    },
                    {
                        icon: <Facebook size={24} />,
                        color: 'bg-blue-600',
                        hover: 'hover:bg-blue-700',
                        link: s.facebook_url,
                        label: 'Facebook'
                    },
                    {
                        icon: <Instagram size={24} />,
                        color: 'bg-pink-600',
                        hover: 'hover:bg-pink-700',
                        link: s.instagram_url,
                        label: 'Instagram'
                    },
                    {
                        icon: <Twitter size={24} />,
                        color: 'bg-sky-500',
                        hover: 'hover:bg-sky-600',
                        link: s.twitter_url,
                        label: 'Twitter'
                    },
                    {
                        icon: <Music size={24} />,
                        color: 'bg-zinc-800 border border-zinc-700',
                        hover: 'hover:bg-zinc-900',
                        link: s.tiktok_url,
                        label: 'TikTok'
                    }
                ].filter(item => item.link)
                setSocials(list)
            })
            .catch(err => console.error("Social widget error:", err))
    }, [])

    if (!mounted || socials.length === 0) return null

    return (
        <div className="fixed left-6 bottom-6 z-50 flex flex-col items-center gap-4">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="flex flex-col gap-3 mb-2 items-center"
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.8 }}
                    >
                        {socials.map((social, idx) => (
                            <motion.a
                                key={idx}
                                href={social.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${social.color} ${social.hover}`}
                                title={social.label}
                                whileHover={{ scale: 1.1 }}
                            >
                                {social.icon}
                            </motion.a>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 border-4 border-black ${isOpen ? 'bg-zinc-800 rotate-180 text-gray-400' : 'bg-primary text-black animate-bounce'}`}
            >
                <ChevronUp size={28} />
            </button>
        </div>
    )
}

