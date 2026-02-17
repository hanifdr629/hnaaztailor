'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export default function Hero() {
    return (
        <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black text-white">
            {/* Background with Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/90 z-10" />

            {/* Background Image (Placeholder) */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center opacity-50"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1594938298603-c8148c472997?q=80&w=2070&auto=format&fit=crop')" }}
            />

            <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 className="text-lg md:text-xl text-primary font-medium tracking-widest uppercase mb-4">Premium Tailoring Services</h2>
                    <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 leading-tight">
                        Elegance Stitched with <span className="text-primary">Perfection</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                        Experience the art of custom tailoring delivered to your doorstep. From bridal wear to formal suits, we craft measurements into masterpieces.
                    </p>

                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                        <Link href="/gallery">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 bg-primary text-black font-semibold rounded-full hover:bg-yellow-500 transition-colors text-lg w-full md:w-auto"
                            >
                                Start Your Order
                            </motion.button>
                        </Link>
                        <Link href="/gallery">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 border border-white/30 backdrop-blur-sm text-white font-semibold rounded-full hover:bg-white/10 transition-colors text-lg w-full md:w-auto"
                            >
                                View Design Gallery
                            </motion.button>
                        </Link>
                    </div>
                </motion.div>
            </div>

            {/* Animated Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, y: [0, 10, 0] }}
                transition={{ delay: 1, duration: 2, repeat: Infinity }}
                className="absolute bottom-10 z-20 w-full flex justify-center"
            >
                <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-1">
                    <div className="w-1 h-2 bg-primary rounded-full" />
                </div>
            </motion.div>
        </section>
    )
}

