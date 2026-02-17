'use client'

import Navbar from '../../components/Navbar'
import { motion } from 'framer-motion'
import { Scissors, Ruler, Truck, Clock } from 'lucide-react'

const services = [
    {
        icon: <Scissors size={40} />,
        title: "Custom Stitching",
        description: "Tailored to perfection. We stitch Shalwar Kameez, Kurtas, Suits, and Bridal wear exactly to your measurements."
    },
    {
        icon: <Ruler size={40} />,
        title: "Alterations",
        description: "Perfect fit guaranteed. We resize and alter your existing clothes to make them fit like new."
    },
    {
        icon: <Truck size={40} />,
        title: "Home Delivery",
        description: "Convenience at your doorstep. We pick up fabrics and deliver finished garments to your home."
    },
    {
        icon: <Clock size={40} />,
        title: "Urgent Stitching",
        description: "Need it fast? We offer express stitching services for weddings and special occasions."
    }
]

export default function Services() {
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
                    <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Our Services</h1>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        We offer a wide range of tailoring services designed to meet your every need.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {services.map((service, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="bg-zinc-900 p-8 rounded-xl hover:bg-zinc-800 transition-colors border border-zinc-800 hover:border-primary/50 group"
                        >
                            <div className="text-primary mb-6 group-hover:scale-110 transition-transform">
                                {service.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                {service.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </main>
    )
}

