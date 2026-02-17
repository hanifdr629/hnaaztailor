'use client'

import Navbar from '../../components/Navbar'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { motion } from 'framer-motion'

export default function Gallery() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    // Fetch products from PHP API
    useEffect(() => {
        // For demo purposes, we'll use static data if API fails or is not yet connected fully in dev
        const fetchProducts = async () => {
            try {
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/products.php`)
                if (Array.isArray(res.data)) {
                    setProducts(res.data)
                } else {
                    // Fallback data
                    setProducts(fallbackProducts)
                }
            } catch (error) {
                console.error("Failed to fetch products", error)
                setProducts(fallbackProducts)
            } finally {
                setLoading(false)
            }
        }

        fetchProducts()
    }, [])

    const fallbackProducts = [
        { id: 1, name: "Classic Shalwar Kameez", category: "Men", price: "2500", image_url: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=1934&auto=format&fit=crop" },
        { id: 2, name: "Sherwani", category: "Groom", price: "15000", image_url: "https://images.unsplash.com/photo-1593032483547-2cb95d535821?q=80&w=1935&auto=format&fit=crop" },
        { id: 3, name: "Embroidered Kurta", category: "Men", price: "3500", image_url: "https://images.unsplash.com/photo-1621257960671-893c5d6e2c39?q=80&w=1964&auto=format&fit=crop" },
        { id: 4, name: "Waistcoat Suit", category: "Men", price: "5000", image_url: "https://images.unsplash.com/photo-1550246140-5119ae4790b8?q=80&w=2070&auto=format&fit=crop" },
    ]

    return (
        <main className="min-h-screen bg-black text-white">
            <Navbar />

            <div className="pt-32 px-4 md:px-20 max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Latest Designs</h1>
                    <p className="text-gray-400">Explore our latest collection of premium stitching designs.</p>
                </motion.div>

                {loading ? (
                    <div className="text-center text-gray-500">Loading designs...</div>
                ) : (
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                        {products.map((product, index) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                className="bg-zinc-900 rounded-xl overflow-hidden group border border-zinc-800"
                            >
                                <div className="h-64 overflow-hidden relative">
                                    <div
                                        className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
                                        style={{ backgroundImage: `url('${product.image_url}')` }}
                                    />
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-bold">{product.name}</h3>
                                        <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded uppercase">{product.category}</span>
                                    </div>
                                    <p className="text-gray-400 text-sm mb-4">Starting from PKR {product.price}</p>
                                    <Link href={`/product?id=${product.id}`}>
                                        <button className="w-full py-3 bg-zinc-800 hover:bg-primary hover:text-black transition-colors rounded-lg font-medium">
                                            View Details
                                        </button>
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    )
}

