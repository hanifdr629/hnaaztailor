'use client'

import Navbar from '../../components/Navbar'
import Measurements from '../../components/Measurements'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, Clock, CheckCircle, Truck, XCircle, LogOut } from 'lucide-react'
import axios from 'axios'

export default function Dashboard() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState('orders')
    const [user, setUser] = useState(null)
    const [orders, setOrders] = useState([])
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [messages, setMessages] = useState([]) // Now support tickets
    const [ticketForm, setTicketForm] = useState({ subject: '', message: '' })
    const [isSubmittingTicket, setIsSubmittingTicket] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [profileForm, setProfileForm] = useState({ name: '', phone: '', whatsapp: '' })
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)

    useEffect(() => {
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser)
            setUser(parsedUser)
            setProfileForm({ name: parsedUser.name, phone: parsedUser.phone, whatsapp: parsedUser.whatsapp || '' })
            fetchOrders(parsedUser.id)
            fetchMessages(parsedUser.id)
            fetchNotifications(parsedUser.id)

            // Live Order Polling
            const orderInterval = setInterval(() => fetchOrders(parsedUser.id), 5000)
            const notifInterval = setInterval(() => fetchNotifications(parsedUser.id), 10000)

            return () => {
                clearInterval(orderInterval)
                clearInterval(notifInterval)
            }
        } else {
            router.push('/login')
        }
    }, [router])

    const fetchOrders = async (userId) => {
        try {
            setLoading(true)
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/orders.php?user_id=${userId}`)
            setOrders(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            console.error("Fetch Orders Error:", err)
        } finally {
            setLoading(false)
        }
    }

    const fetchMessages = async (userId) => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/support.php?user_id=${userId}`)
            setMessages(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            setMessages([])
        }
    }

    const handleCreateTicket = async () => {
        if (!ticketForm.subject || !ticketForm.message) {
            alert("Please fill in both subject and message.")
            return
        }
        try {
            setIsSubmittingTicket(true)
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/support.php`, {
                user_id: user.id,
                subject: ticketForm.subject,
                message: ticketForm.message
            })
            setTicketForm({ subject: '', message: '' })
            fetchMessages(user.id)
            alert("Ticket created successfully!")
        } catch (err) {
            alert("Failed to create ticket.")
        } finally {
            setIsSubmittingTicket(false)
        }
    }

    const fetchNotifications = async (userId) => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/notifications.php?user_id=${userId}`)
            setNotifications(Array.isArray(res.data) ? res.data : [])
        } catch (e) { }
    }

    const handleProfileUpdate = async () => {
        try {
            setIsUpdatingProfile(true)
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth.php?action=update_profile`, {
                id: user.id,
                ...profileForm
            })
            const updatedUser = res.data.user
            setUser(updatedUser)
            localStorage.setItem('user', JSON.stringify(updatedUser))
            alert("Profile updated successfully!")
        } catch (err) {
            alert("Failed to update profile.")
        } finally {
            setIsUpdatingProfile(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        router.push('/')
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Received': return <Clock className="text-blue-500" />
            case 'Cutting':
            case 'Stitching':
            case 'Finishing': return <Package className="text-yellow-500" />
            case 'Ready': return <CheckCircle className="text-green-500" />
            case 'Delivered': return <Truck className="text-green-500" />
            case 'Cancelled': return <XCircle className="text-red-500" />
            default: return <Clock className="text-gray-500" />
        }
    }

    if (!user) return null // or a loading spinner

    return (
        <main className="min-h-screen bg-black text-white">
            <Navbar />

            <div className="pt-32 px-4 md:px-20 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">My Dashboard</h1>
                        <p className="text-gray-400">Welcome, {user.name}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg hover:bg-zinc-800 hover:text-red-400 transition-colors"
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>

                <div className="flex gap-4 mb-8 border-b border-zinc-800 pb-1 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-4 py-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'orders' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        Order History
                    </button>
                    <button
                        onClick={() => setActiveTab('measurements')}
                        className={`px-4 py-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'measurements' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        My Measurements
                    </button>
                    <button
                        onClick={() => setActiveTab('messages')}
                        className={`px-4 py-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'messages' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        Messages & Support
                    </button>
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`px-4 py-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'profile' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        My Profile
                    </button>
                    <button
                        onClick={() => setActiveTab('notifications')}
                        className={`px-4 py-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'notifications' ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-white'}`}
                    >
                        Notifications
                    </button>
                </div>

                {activeTab === 'orders' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                    >
                        {orders.length === 0 ? (
                            <div className="text-center py-20 bg-zinc-900 rounded-xl border border-zinc-800">
                                <Package size={48} className="mx-auto mb-4 text-gray-600" />
                                <p className="text-gray-400">No orders found.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {orders.map((order) => (
                                    <div key={order.id} className="bg-zinc-900/50 p-6 rounded-[2rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:border-primary/30 transition-all group">
                                        <div className="flex items-center gap-6">
                                            <div className="w-20 h-24 rounded-2xl overflow-hidden border border-zinc-800 bg-black">
                                                <img src={order.product_image || null} alt={order.product_name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-serif font-bold text-xl">{order.product_name}</h3>
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${order.status === 'Delivered' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                        order.status === 'Cancelled' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                            order.status === 'Accepted' || order.status === 'Approved' ? 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_rgba(234,179,8,0.2)]' :
                                                                order.status === 'Ready' || order.status === 'Dispatched' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                                                                    'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                                <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest flex items-center gap-2">
                                                    <Clock size={12} /> {new Date(order.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    <span className="w-1 h-1 bg-zinc-700 rounded-full"></span>
                                                    Order #{order.id}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                                            <div className="text-right">
                                                <p className="text-[10px] uppercase font-black text-gray-500">Amount</p>
                                                <p className="font-serif font-bold text-xl italic text-primary">Rs. {parseInt(order.total_amount).toLocaleString()}</p>
                                            </div>
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="px-6 py-3 bg-zinc-800 rounded-xl text-xs font-black uppercase hover:bg-primary hover:text-black transition-all group-hover:shadow-lg group-hover:shadow-primary/10"
                                            >
                                                View Info
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <AnimatePresence>
                                    {selectedOrder && (
                                        <motion.div
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
                                            onClick={() => setSelectedOrder(null)}
                                        >
                                            <motion.div
                                                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                                                className="bg-zinc-950 border border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)]"
                                                onClick={e => e.stopPropagation()}
                                            >
                                                <div className="p-8 border-b border-white/5 flex justify-between items-center">
                                                    <h2 className="text-2xl font-serif font-bold text-primary italic">Order Details</h2>
                                                    <button onClick={() => setSelectedOrder(null)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><XCircle size={24} /></button>
                                                </div>
                                                <div className="p-8 overflow-y-auto max-h-[70vh] space-y-8">
                                                    <div className="grid grid-cols-2 gap-8">
                                                        <div className="space-y-4">
                                                            <div className="flex gap-4">
                                                                <img src={selectedOrder.product_image || null} className="w-24 h-32 object-cover rounded-2xl border border-white/5" />
                                                                <div>
                                                                    <p className="text-[10px] uppercase font-black text-gray-500">Design</p>
                                                                    <p className="font-bold text-lg">{selectedOrder.product_name}</p>
                                                                    <p className="text-xs text-primary font-bold mt-2 italic">{selectedOrder.status}</p>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] uppercase font-black text-gray-500">Measurements</p>
                                                                <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2">
                                                                    {Object.entries(selectedOrder.measurement_details || {}).map(([k, v]) => (
                                                                        <div key={k} className="flex justify-between border-b border-zinc-900 pb-1">
                                                                            <span className="text-[10px] text-gray-400 uppercase font-black">{k.replace('_', ' ')}</span>
                                                                            <span className="text-[10px] text-white font-bold">{v}"</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-6">
                                                            <div>
                                                                <p className="text-[10px] uppercase font-black text-gray-500">Shipping To</p>
                                                                <p className="text-sm font-bold mt-1">{selectedOrder.customer_address}</p>
                                                                <p className="text-sm text-gray-400 mt-1">WhatsApp: {selectedOrder.customer_whatsapp}</p>
                                                            </div>
                                                            <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                                                                <div className="flex justify-between mb-2">
                                                                    <span className="text-[10px] text-gray-400 uppercase font-black">{selectedOrder.payment_method === 'COD' ? 'Delivery + Advance' : 'Subtotal'}</span>
                                                                    <span className="text-sm font-bold">Rs. {selectedOrder.payment_method === 'COD' ? parseFloat(selectedOrder.advance_paid).toLocaleString() : parseFloat(selectedOrder.stitching_price).toLocaleString()}</span>
                                                                </div>
                                                                <div className="flex justify-between mb-4">
                                                                    <span className="text-[10px] text-gray-400 uppercase font-black">{selectedOrder.payment_method === 'COD' ? 'Balance Due' : 'Fabric'}</span>
                                                                    <span className="text-sm font-bold">
                                                                        {selectedOrder.payment_method === 'COD'
                                                                            ? `Rs. ${(parseFloat(selectedOrder.total_amount) - parseFloat(selectedOrder.advance_paid)).toLocaleString()}`
                                                                            : (selectedOrder.fabric_price > 0 ? `Rs. ${selectedOrder.fabric_price}` : 'Own Fabric')
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <div className="flex justify-between pt-4 border-t border-white/10">
                                                                    <span className="text-xs text-primary uppercase font-black">{selectedOrder.payment_method === 'COD' ? 'Paid Upfront' : 'Total Price'}</span>
                                                                    <span className="text-lg font-serif font-bold text-primary">
                                                                        Rs. {parseFloat(selectedOrder.total_amount).toLocaleString()}
                                                                    </span>
                                                                </div>
                                                                {selectedOrder.payment_method === 'COD' && (parseFloat(selectedOrder.total_amount) - parseFloat(selectedOrder.advance_paid)) > 0 && (
                                                                    <p className="text-[9px] text-primary italic mt-3 font-bold text-center">Aap ne baqi Rs. {(parseFloat(selectedOrder.total_amount) - parseFloat(selectedOrder.advance_paid)).toLocaleString()} suite milne par dene hain.</p>
                                                                )}
                                                            </div>
                                                            {selectedOrder.notes && (
                                                                <div>
                                                                    <p className="text-[10px] uppercase font-black text-gray-500">Special Notes</p>
                                                                    <p className="text-xs text-zinc-400 italic mt-1 leading-relaxed">"{selectedOrder.notes}"</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="p-6 bg-zinc-900/50 flex justify-center">
                                                    <p className="text-[10px] uppercase font-black text-zinc-600 tracking-[0.2em]">H. Naaz Premium Tailoring Hub</p>
                                                </div>
                                            </motion.div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </motion.div>
                )}

                {activeTab === 'messages' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6 pb-20"
                    >
                        {/* New Ticket Form */}
                        <div className="bg-zinc-900/50 p-6 rounded-[2rem] border border-zinc-800">
                            <h3 className="text-xl font-bold font-serif mb-4 text-primary italic">Detail Your Issue</h3>
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Subject (e.g. Order #123 Delay)"
                                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary outline-none"
                                    value={ticketForm.subject}
                                    onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                                />
                                <textarea
                                    rows="4"
                                    placeholder="Describe your issue in detail..."
                                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary outline-none"
                                    value={ticketForm.message}
                                    onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                                ></textarea>
                                <button
                                    onClick={handleCreateTicket}
                                    disabled={isSubmittingTicket}
                                    className="px-8 py-3 bg-primary text-black font-black uppercase tracking-widest rounded-xl hover:bg-yellow-500 transition-all shadow-lg shadow-primary/10 disabled:opacity-50"
                                >
                                    {isSubmittingTicket ? 'Submitting...' : 'Submit Ticket'}
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-gray-400 mt-8 mb-4 px-2">Your Ticket History</h3>

                        {messages.length === 0 ? (
                            <div className="text-center py-10 bg-zinc-900 rounded-[2rem] border border-zinc-800">
                                <p className="text-gray-500 italic">No tickets found.</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <div key={msg.id} className="bg-zinc-900/50 p-8 rounded-[2rem] border border-zinc-800 premium-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase font-black text-gray-500 tracking-widest">{new Date(msg.created_at).toLocaleDateString()}</p>
                                            <h4 className="font-bold text-lg text-white">{msg.subject}</h4>
                                        </div>
                                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${msg.status === 'replied' ? 'bg-primary/20 text-primary border border-primary/20' : 'bg-zinc-800 text-gray-500'}`}>
                                            {msg.status}
                                        </span>
                                    </div>
                                    <p className="text-gray-400 font-medium mb-6 italic">"{msg.message}"</p>

                                    {msg.admin_reply && (
                                        <div className="p-6 bg-primary/5 rounded-2xl border border-primary/20 relative">
                                            <div className="absolute -top-3 left-6 px-2 bg-black text-primary text-[10px] font-black uppercase tracking-widest">Admin Reply</div>
                                            <p className="text-primary italic leading-relaxed">"{msg.admin_reply}"</p>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </motion.div>
                )}

                {activeTab === 'measurements' && (
                    <Measurements userId={user.id} />
                )}

                {activeTab === 'profile' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-zinc-900/50 p-8 rounded-[2rem] border border-zinc-800 max-w-2xl premium-card"
                    >
                        <h3 className="text-xl font-bold font-serif mb-8 text-primary italic">Profile Settings</h3>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] uppercase font-black text-gray-500 mb-2 ml-1">Full Name</label>
                                <input
                                    type="text"
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-black text-gray-500 mb-2 ml-1">Email (Read Only)</label>
                                <input type="email" value={user.email} disabled className="w-full bg-black/50 border border-zinc-800 rounded-2xl p-4 text-gray-500 cursor-not-allowed outline-none" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] uppercase font-black text-gray-500 mb-2 ml-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={profileForm.phone}
                                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary outline-none font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black text-gray-500 mb-2 ml-1">WhatsApp Number</label>
                                    <input
                                        type="tel"
                                        value={profileForm.whatsapp}
                                        onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary outline-none font-mono"
                                        placeholder="e.g. 923001234567"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleProfileUpdate}
                                disabled={isUpdatingProfile}
                                className="w-full py-4 bg-primary text-black font-black uppercase tracking-widest rounded-2xl hover:bg-yellow-500 transition-all shadow-lg shadow-primary/10 disabled:opacity-50"
                            >
                                {isUpdatingProfile ? 'Updating...' : 'Update Profile Details'}
                            </button>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'notifications' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4 max-w-3xl pb-20"
                        onViewportEnter={() => {
                            if (notifications.some(n => !n.is_read)) {
                                axios.post(`${process.env.NEXT_PUBLIC_API_URL}/notifications.php`, { user_id: user.id })
                                    .then(() => {
                                        // Update local state
                                        setNotifications(notifications.map(n => ({ ...n, is_read: 1 })))
                                        // Dispatch event for Navbar
                                        window.dispatchEvent(new Event('notificationsUpdated'))
                                    })
                                    .catch(err => console.error(err))
                            }
                        }}
                    >
                        <h3 className="text-xl font-bold font-serif mb-6 text-primary italic">Your Alerts</h3>
                        {notifications.length === 0 ? (
                            <div className="text-center py-20 bg-zinc-900 rounded-[2rem] border border-zinc-800">
                                <p className="text-gray-500 italic">No notifications yet.</p>
                            </div>
                        ) : (
                            notifications.map((notif) => (
                                <div key={notif.id} className={`p-6 rounded-3xl border transition-all ${notif.is_read ? 'bg-zinc-900/30 border-zinc-800' : 'bg-primary/5 border-primary/20 shadow-lg shadow-primary/5'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-[10px] uppercase font-black text-gray-500 tracking-widest">{new Date(notif.created_at).toLocaleString()}</p>
                                        {!notif.is_read && <span className="w-2 h-2 bg-primary rounded-full animate-ping"></span>}
                                    </div>
                                    <p className={`text-sm ${notif.is_read ? 'text-gray-400' : 'text-white font-bold italic'}`}>{notif.message}</p>
                                </div>
                            ))
                        )}
                    </motion.div>
                )}
            </div>
        </main>
    )
}

