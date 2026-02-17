'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Star, ShieldCheck, Truck, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import axios from 'axios'

function ProductContent() {
    const searchParams = useSearchParams()
    const id = searchParams.get('id')
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeImage, setActiveImage] = useState(0)
    const [selectedFabric, setSelectedFabric] = useState(null)
    const [selectedColor, setSelectedColor] = useState(null)
    const [fabricSource, setFabricSource] = useState('tailor') // 'tailor' or 'customer'
    const [settings, setSettings] = useState(null)

    useEffect(() => {
        if (!id) return;

        const fetchProduct = async () => {
            try {
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/products.php`)
                const found = res.data.find(p => p.id == id)
                setProduct(found)
            } catch (err) {
                console.error("Fetch error:", err)
            } finally {
                setLoading(false)
            }
        }
        fetchProduct()

        // Fetch settings for fabric instructions
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`)
            .then(res => setSettings(res.data))
            .catch(err => console.error('Settings fetch error:', err))
    }, [id])

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    )

    if (!product) return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
            <Link href="/" className="text-primary hover:underline flex items-center gap-2">
                <ArrowLeft size={16} /> Back to Home
            </Link>
        </div>
    )

    const nextImage = () => setActiveImage((prev) => (prev + 1) % product.images.length)
    const prevImage = () => setActiveImage((prev) => (prev - 1 + product.images.length) % product.images.length)

    return (
        <div className="min-h-screen bg-[#050505] text-white">
            <Navbar />

            <main className="max-w-screen-xl mx-auto px-4 pt-32 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

                    {/* Image Gallery */}
                    <div className="space-y-4">
                        <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden border border-zinc-800 bg-zinc-900 group">
                            <AnimatePresence mode='wait'>
                                <motion.img
                                    key={activeImage}
                                    src={product.images[activeImage]}
                                    initial={{ opacity: 0, scale: 1.1 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            {product.images.length > 1 && (
                                <>
                                    <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-4 bg-black/40 backdrop-blur-md rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-black">
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-black/40 backdrop-blur-md rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-black">
                                        <ChevronRight size={24} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnails */}
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {product.images.map((img, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveImage(idx)}
                                    className={`relative min-w-[100px] aspect-[4/5] rounded-2xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary ring-4 ring-primary/20' : 'border-zinc-800'}`}
                                >
                                    <img src={img} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="space-y-8 lg:sticky lg:top-32">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <span className="bg-primary/20 text-primary text-[10px] font-black uppercase px-3 py-1 rounded-full border border-primary/20 tracking-widest">
                                    {product.category}
                                </span>
                                <div className="flex items-center gap-1 text-primary">
                                    <Star size={12} fill="currentColor" />
                                    <span className="text-xs font-bold">Premium Quality</span>
                                </div>
                            </div>
                            <h1 className="text-5xl font-serif font-bold text-white mb-2 leading-tight">
                                {product.name}
                            </h1>
                            <p className="text-4xl font-serif font-black italic text-primary">
                                Rs. {parseFloat(product.price).toLocaleString()}
                            </p>
                        </div>


                        {/* Fabric Source Selection */}
                        <div className="p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800 space-y-4">
                            <h3 className="text-xs uppercase font-black text-gray-500 tracking-widest">Fabric Option</h3>
                            <div className="space-y-3">
                                <button
                                    onClick={() => {
                                        setFabricSource('tailor')
                                        setSelectedFabric(null)
                                        setSelectedColor(null)
                                    }}
                                    className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${fabricSource === 'tailor'
                                        ? 'border-primary bg-primary/10'
                                        : 'border-zinc-800 hover:border-zinc-700'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${fabricSource === 'tailor' ? 'border-primary' : 'border-zinc-600'}`}>
                                            {fabricSource === 'tailor' && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                                        </div>
                                        <div>
                                            <span className="font-bold text-white block">Tailor Will Provide Fabric</span>
                                            <span className="text-xs text-gray-400">Choose from our premium fabric collection</span>
                                        </div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => {
                                        setFabricSource('customer')
                                        setSelectedFabric(null)
                                        setSelectedColor(null)
                                    }}
                                    className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${fabricSource === 'customer'
                                        ? 'border-primary bg-primary/10'
                                        : 'border-zinc-800 hover:border-zinc-700'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${fabricSource === 'customer' ? 'border-primary' : 'border-zinc-600'}`}>
                                            {fabricSource === 'customer' && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                                        </div>
                                        <div>
                                            <span className="font-bold text-white block">I Will Provide My Own Fabric</span>
                                            <span className="text-xs text-gray-400">Bring your own fabric material</span>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className="p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800 space-y-4">
                            <h3 className="text-xs uppercase font-black text-gray-500 tracking-widest">Description</h3>
                            <p className="text-gray-400 leading-relaxed italic">
                                "{product.description || 'Our master tailors ensure every stitch tells a story of perfection. This premium design is crafted for those who value elegance and tradition.'}"
                            </p>
                        </div>

                        {/* Show instructions if customer's own fabric */}
                        {fabricSource === 'customer' && settings?.my_own_fabric_instructions && (
                            <div className="p-6 bg-primary/10 rounded-3xl border border-primary/30 space-y-3">
                                <h3 className="text-xs uppercase font-black text-primary tracking-widest flex items-center gap-2">
                                    <ShieldCheck size={16} />
                                    Fabric Delivery Instructions
                                </h3>
                                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                                    {settings.my_own_fabric_instructions}
                                </p>
                            </div>
                        )}

                        {/* Fabric Selection - Only show if tailor fabric */}
                        {fabricSource === 'tailor' && product.fabrics && product.fabrics.length > 0 && (
                            <div className="p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800 space-y-4">
                                <h3 className="text-xs uppercase font-black text-gray-500 tracking-widest">Select Fabric</h3>
                                <div className="space-y-3">
                                    {product.fabrics.map((fabric, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedFabric(fabric)}
                                            className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${selectedFabric?.name === fabric.name
                                                ? 'border-primary bg-primary/10'
                                                : 'border-zinc-800 hover:border-zinc-700'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="font-bold text-white">{fabric.name}</span>
                                                <span className="text-primary font-bold">+Rs. {parseFloat(fabric.price).toLocaleString()}</span>
                                            </div>
                                            <p className="text-xs text-gray-400 italic">{fabric.description}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Color Selection - Only show if tailor fabric */}
                        {fabricSource === 'tailor' && product.color_names && product.color_names.length > 0 && (
                            <div className="p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800 space-y-4">
                                <h3 className="text-xs uppercase font-black text-gray-500 tracking-widest">Select Color</h3>
                                <div className="flex flex-wrap gap-4">
                                    {product.color_names.map((colorObj, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedColor(colorObj)}
                                            className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedColor?.color === colorObj.color
                                                ? 'border-primary bg-primary/10'
                                                : 'border-zinc-800 hover:border-zinc-700'
                                                }`}
                                        >
                                            <div
                                                className="w-12 h-12 rounded-lg border-2 border-zinc-700"
                                                style={{ backgroundColor: colorObj.color }}
                                            />
                                            <span className="text-xs font-bold text-gray-300">{colorObj.name || colorObj.color}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800">
                                <Truck className="text-primary" size={20} />
                                <span className="text-xs font-bold text-gray-400">Home Delivery</span>
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800">
                                <ShieldCheck className="text-primary" size={20} />
                                <span className="text-xs font-bold text-gray-400">Hand-made Craft</span>
                            </div>
                        </div>

                        <Link
                            href={`/order?productId=${product.id}&productName=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(product.image_url)}&fabricSource=${fabricSource}${selectedFabric ? `&fabricName=${encodeURIComponent(selectedFabric.name)}&fabricPrice=${selectedFabric.price}` : ''}${selectedColor ? `&color=${encodeURIComponent(selectedColor.color)}&colorName=${encodeURIComponent(selectedColor.name || selectedColor.color)}` : ''}`}
                            className="flex items-center justify-center gap-3 w-full py-6 bg-primary text-black font-black uppercase tracking-widest rounded-3xl hover:bg-yellow-500 transition-all shadow-[0_20px_40px_-15px_rgba(234,179,8,0.3)] hover:-translate-y-1 active:scale-95 text-lg"
                        >
                            <ShoppingBag size={24} />
                            Book Custom Order Now
                        </Link>

                        <div className="pt-8 border-t border-zinc-800">
                            <p className="text-[10px] text-gray-500 uppercase font-bold text-center">
                                Masterfully tailored by H. Naaz Tailor
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default function ProductDetail() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        }>
            <ProductContent />
        </Suspense>
    )
}
