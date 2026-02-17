'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Scissors, LogOut, ChevronDown, Filter, Settings, User, Phone } from 'lucide-react'
import axios from 'axios'

export default function AdminOrders() {
    const router = useRouter()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [selectedOrder, setSelectedOrder] = useState(null)
    const [settings, setSettings] = useState(null)

    useEffect(() => {
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`).then(res => setSettings(res.data))
    }, [])

    useEffect(() => {
        const token = localStorage.getItem('admin_token')
        if (!token) {
            router.push('/admin')
            return
        }
        fetchOrders()

        fetchOrders()
    }, [router])

    const fetchOrders = async () => {
        try {
            setLoading(true)
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/orders.php`)
            setOrders(res.data)
        } catch (err) {
            setError("Failed to load orders.")
        } finally {
            setLoading(false)
        }
    }

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            // Optimistic update
            const originalOrders = [...orders]
            setOrders(orders.map(order => order.id === orderId ? { ...order, status: newStatus } : order))

            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/orders.php`, { order_id: orderId, status: newStatus })
        } catch (err) {
            alert("Failed to update status. Please try again.")
            fetchOrders() // Revert to original
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_user')
        router.push('/admin')
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black text-white flex text-sm">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block fixed h-full">
                <h2 className="text-xl font-serif font-bold text-primary mb-8 px-2">H. Naaz Admin</h2>
                <nav className="space-y-2">
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <LayoutDashboard size={20} />
                        <span>Overview</span>
                    </Link>
                    <Link href="/admin/orders" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <ShoppingBag size={20} />
                        <span>Orders</span>
                    </Link>
                    <Link href="/admin/products" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <Scissors size={20} />
                        <span>Products/Designs</span>
                    </Link>
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <Settings size={20} />
                        <span>Settings</span>
                    </Link>
                    <Link href="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <User size={20} />
                        <span>Users</span>
                    </Link>
                    <Link href="/admin/messages" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <Phone size={20} />
                        <span>Support</span>
                    </Link>
                    <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors mt-8">
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold italic tracking-tighter">Order Management</h1>
                        <p className="text-gray-500 mt-1 italic text-base">Detailed view of stitching and product orders</p>
                    </div>
                </div>

                {error && <div className="p-4 bg-red-900/20 border border-red-900/30 rounded-xl mb-6 text-red-400">{error}</div>}

                <div className="bg-zinc-900/50 backdrop-blur-xl rounded-[2.5rem] border border-zinc-800/50 overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-gray-400">
                            <thead className="bg-zinc-800/50 text-gray-300 uppercase text-[10px] tracking-[0.2em] font-black">
                                <tr>
                                    <th className="px-8 py-6">Order</th>
                                    <th className="px-8 py-6">Customer</th>
                                    <th className="px-8 py-6">Status Info</th>
                                    <th className="px-8 py-6">Details</th>
                                    <th className="px-8 py-6 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50 text-xs">
                                {orders.length > 0 ? (
                                    orders.map((order) => (
                                        <tr key={order.id} className="hover:bg-zinc-800/20 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-primary font-black text-lg italic tracking-tighter">#{order.id}</span>
                                                    <span className="text-[10px] text-gray-600 font-mono mt-1">
                                                        {new Date(order.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-white font-bold text-base">{order.customer_name}</span>
                                                    <span className="text-gray-500 flex items-center gap-2">
                                                        <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded uppercase tracking-tighter">WhatsApp: {order.customer_whatsapp || 'N/A'}</span>
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="relative group/status inline-block">
                                                    <button className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${order.status === 'Delivered' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                        order.status === 'Cancelled' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                            order.status === 'Accepted' || order.status === 'Approved' ? 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]' :
                                                                'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                                        }`}>
                                                        {order.status}
                                                        <ChevronDown size={12} />
                                                    </button>
                                                    <div className="absolute left-0 top-full mt-2 w-40 bg-black border border-zinc-800 rounded-2xl shadow-2xl hidden group-hover/status:block z-50 overflow-hidden">
                                                        {['Pending', 'Received', 'Accepted', 'Approved', 'Cutting', 'Stitching', 'Finishing', 'Dispatched', 'Ready', 'Delivered', 'Cancelled'].map(s => (
                                                            <button
                                                                key={s}
                                                                onClick={() => handleStatusChange(order.id, s)}
                                                                className="w-full text-left px-4 py-2 hover:bg-zinc-800 text-[10px] uppercase font-bold text-gray-400 hover:text-white"
                                                            >
                                                                {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-white font-black italic text-sm">₨ {parseFloat(order.total_amount).toLocaleString()}</span>
                                                    <span className="text-[10px] text-zinc-600 italic">Expected: {order.expected_date || 'ASAP'}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="px-6 py-2.5 bg-zinc-800 hover:bg-primary hover:text-black rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="py-20 text-center italic text-gray-700">No orders found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Detailed Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-[3rem] w-full max-w-4xl p-8 shadow-[0_30px_100px_rgba(0,0,0,1)] relative animate-in fade-in zoom-in duration-300">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="absolute top-6 right-6 w-12 h-12 flex items-center justify-center bg-zinc-800 rounded-full hover:bg-zinc-700 text-white transition-all shadow-xl"
                            >✕</button>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {/* Left Side: Order & Customer */}
                                <div className="space-y-8">
                                    <div>
                                        <h2 className="text-primary font-black italic text-5xl tracking-tighter">ORDER #{selectedOrder.id}</h2>
                                        <p className="text-gray-500 mt-2 font-mono">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                                    </div>

                                    <div className="bg-black/50 p-6 rounded-3xl border border-zinc-800 space-y-4">
                                        <h3 className="text-xs uppercase tracking-[0.3em] font-black text-gray-600 mb-4">Customer Intelligence</h3>
                                        <div className="flex flex-col gap-4">
                                            <div>
                                                <label className="text-[10px] uppercase text-zinc-600 block mb-1">Full Name</label>
                                                <p className="text-white font-bold text-lg">{selectedOrder.customer_name}</p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] uppercase text-zinc-600 block mb-1">WhatsApp</label>
                                                    <p className="text-white font-mono">{selectedOrder.customer_whatsapp || selectedOrder.customer_phone || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <label className="text-[10px] uppercase text-zinc-600 block mb-1">Email</label>
                                                    <p className="text-white font-mono text-[10px]">{selectedOrder.customer_email || 'N/A'}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] uppercase text-zinc-600 block mb-1">Delivery Address</label>
                                                <p className="text-white/80 text-xs italic">{selectedOrder.customer_address || 'No address provided'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-black/50 p-6 rounded-3xl border border-zinc-800 space-y-4">
                                        <h3 className="text-xs uppercase tracking-[0.3em] font-black text-gray-600 mb-4">Product Details</h3>
                                        <div className="flex gap-4 items-center">
                                            {selectedOrder.product_image && (
                                                <img src={selectedOrder.product_image} className="w-16 h-16 object-cover rounded-xl" />
                                            )}
                                            <div>
                                                <p className="text-white font-bold">{selectedOrder.product_name || 'Custom Stitching'}</p>
                                                <div className="mt-2 space-y-1">
                                                    <p className="text-primary text-[10px] font-black uppercase">
                                                        Fabric: <span className="text-white">{selectedOrder.fabric_selected || selectedOrder.fabric_option || 'N/A'}</span>
                                                    </p>
                                                    {selectedOrder.fabric_price > 0 && (
                                                        <p className="text-primary text-[10px] font-black uppercase">
                                                            Fabric Price: <span className="text-white">₨ {parseFloat(selectedOrder.fabric_price).toLocaleString()}</span>
                                                        </p>
                                                    )}
                                                </div>
                                                {selectedOrder.color && (
                                                    <p className="text-white text-[10px] font-bold uppercase mt-1 tracking-wider">Color: {selectedOrder.color}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {selectedOrder.notes && (
                                        <div className="bg-yellow-900/10 p-6 rounded-3xl border border-yellow-700/30 space-y-2">
                                            <h3 className="text-xs uppercase tracking-[0.3em] font-black text-yellow-500 mb-2">Customer Instructions</h3>
                                            <p className="text-white italic text-sm">"{selectedOrder.notes}"</p>
                                        </div>
                                    )}
                                </div>

                                {/* Right Side: Measurements & Payment */}
                                <div className="space-y-8">
                                    <div className="bg-zinc-800/30 p-8 rounded-[2rem] border border-primary/20">
                                        <h3 className="text-primary font-black italic uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                            <Scissors size={18} /> Measurement Specifications
                                        </h3>
                                        {selectedOrder.measurement_details ? (
                                            <div className="grid grid-cols-3 gap-y-6 gap-x-2">
                                                {Object.entries(selectedOrder.measurement_details).map(([key, val]) => {
                                                    const config = settings?.measurement_config?.find(m => m.id === key)
                                                    return (
                                                        <div key={key} className="text-center">
                                                            <span className="text-[10px] text-gray-500 uppercase block mb-1">{config?.label || key}</span>
                                                            <span className="text-white font-black text-lg italic">{val || '-'}</span>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-gray-600 italic text-center">No measurements provided</p>
                                        )}
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="text-xs uppercase tracking-[0.3em] font-black text-gray-600">Payment Status</h3>
                                        <div className="bg-black/50 p-6 rounded-3xl border border-zinc-800 flex justify-between items-center">
                                            <div>
                                                <p className="text-[10px] text-gray-600 uppercase">Method</p>
                                                <p className="text-white font-bold">{selectedOrder.payment_method}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-gray-600 uppercase">Total Payable</p>
                                                <p className="text-primary font-black italic text-2xl">₨ {parseFloat(selectedOrder.total_amount).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        {selectedOrder.transaction_id && (
                                            <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl flex justify-between items-center">
                                                <div>
                                                    <p className="text-[10px] text-primary uppercase font-black">Transaction ID</p>
                                                    <p className="text-white font-mono font-bold tracking-widest uppercase">{selectedOrder.transaction_id}</p>
                                                </div>
                                                {selectedOrder.payment_screenshot && (
                                                    <a href={selectedOrder.payment_screenshot} target="_blank" className="bg-white text-black px-4 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-zinc-200 transition-all shadow-lg shadow-white/10">Proof</a>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-[10px] uppercase text-zinc-600 font-bold block mb-2">Completion Deadline</label>
                                        <div className="p-4 bg-zinc-800 rounded-2xl text-primary font-black text-xl italic border-r-4 border-primary">
                                            {selectedOrder.expected_date ? new Date(selectedOrder.expected_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'NOT SPECIFIED'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

