'use client'

import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import { motion } from 'framer-motion'
import axios from 'axios'

export default function AboutUs() {
    const [settings, setSettings] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
       axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`) .then(res => {
            setSettings(res.data)
            setLoading(false)
        })
    }, [])

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    )

    return (
        <main className="min-h-screen bg-black text-white">
            <Navbar />

            <div className="pt-32 pb-20 px-4 md:px-20 max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-5xl md:text-7xl font-serif font-bold text-primary italic mb-6 tracking-tighter">
                        About Our <span className="text-white underline decoration-primary/30 underline-offset-8">Legacy</span>
                    </h1>
                    <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="prose prose-invert prose-primary max-w-none"
                >
                    <div className="bg-zinc-900/40 p-10 md:p-16 rounded-[4rem] border border-zinc-800 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:bg-primary/10 transition-all duration-1000"></div>

                        <p className="text-xl md:text-2xl text-gray-300 leading-relaxed font-serif italic text-center whitespace-pre-wrap">
                            {settings?.about_us || "Welcome to H. Naaz Tailor, where heritage meets modern elegance. Our master tailors have been crafting perfection for over 15 years, ensuring that every garment is a masterpiece of precision and style."}
                        </p>
                    </div>
                </motion.div>

                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 text-center">
                        <h3 className="text-primary font-black text-3xl mb-2 italic">15+</h3>
                        <p className="text-[10px] uppercase font-black tracking-widest text-gray-500">Years of Craftsmanship</p>
                    </div>
                    <div className="p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 text-center">
                        <h3 className="text-primary font-black text-3xl mb-2 italic">10k+</h3>
                        <p className="text-[10px] uppercase font-black tracking-widest text-gray-500">Perfect Fits Delivered</p>
                    </div>
                    <div className="p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 text-center">
                        <h3 className="text-primary font-black text-3xl mb-2 italic">100%</h3>
                        <p className="text-[10px] uppercase font-black tracking-widest text-gray-500">Hand-Stitched Quality</p>
                    </div>
                </div>
            </div>
        </main>
    )
}

