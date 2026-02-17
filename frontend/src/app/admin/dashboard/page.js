'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Users, Scissors, LogOut, Clock, CheckCircle, Settings, Phone } from 'lucide-react'
import axios from 'axios'

export default function AdminDashboard() {
    const router = useRouter()
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        completedOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0
    })
    const [recentOrders, setRecentOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('admin_token')
        const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}')
        const ADMIN_EMAIL = 'm.muneeb45100607@gmail.com'

        if (!token || adminUser.email !== ADMIN_EMAIL) {
            router.push('/admin')
            return
        }

        const fetchData = async () => {
            try {
                const [statsRes, ordersRes] = await Promise.all([
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin_stats.php`),
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/orders.php`)
                ])
                setStats(statsRes.data)
                setRecentOrders(ordersRes.data.slice(0, 5)) // Get first 5
            } catch (err) {
                console.error("Fetch Data Error:", err)
                setError("Failed to load dashboard data. Please try again later.")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [router])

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
        <div className="min-h-screen bg-black text-white flex">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block fixed h-full">
                <h2 className="text-xl font-serif font-bold text-primary mb-8 px-2">H. Naaz Admin</h2>
                <nav className="space-y-2">
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <LayoutDashboard size={20} />
                        <span>Overview</span>
                    </Link>
                    <Link href="/admin/orders" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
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
                        <Users size={20} />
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
                    <h1 className="text-3xl font-bold">Dashboard Overview</h1>
                    {error && <span className="text-red-500 text-sm">{error}</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Orders */}
                    <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-blue-900/30 rounded-lg text-blue-400">
                                <ShoppingBag size={24} />
                            </div>
                            <span className="text-xs text-gray-500 bg-zinc-800 px-2 py-1 rounded">Lifetime</span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.totalOrders}</h3>
                        <p className="text-gray-400 text-sm">Total Orders</p>
                    </div>

                    {/* Pending Orders */}
                    <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-yellow-900/30 rounded-lg text-yellow-400">
                                <Clock size={24} />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.pendingOrders}</h3>
                        <p className="text-gray-400 text-sm">In-Progress</p>
                    </div>

                    {/* Customers */}
                    <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-purple-900/30 rounded-lg text-purple-400">
                                <Users size={24} />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.totalCustomers}</h3>
                        <p className="text-gray-400 text-sm">Total Customers</p>
                    </div>

                    {/* Revenue */}
                    <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-green-900/30 rounded-lg text-green-400">
                                <span className="font-bold text-xl">₨</span>
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{stats.totalRevenue.toLocaleString()}</h3>
                        <p className="text-gray-400 text-sm">Total Revenue (PKR)</p>
                    </div>
                </div>

                {/* Recent Orders Table */}
                <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
                    <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                        <h3 className="text-xl font-bold">Recent Orders</h3>
                        <Link href="/admin/orders" className="text-primary text-sm hover:underline">View All</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-400">
                            <thead className="bg-zinc-800/50 text-gray-300 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Order ID</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.length > 0 ? (
                                    recentOrders.map((order) => (
                                        <tr key={order.id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                                            <td className="px-6 py-4">#{order.id}</td>
                                            <td className="px-6 py-4 font-medium text-white">{order.customer_name}</td>
                                            <td className="px-6 py-4">₨ {parseFloat(order.total_amount).toLocaleString()}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs border ${order.status === 'Delivered' ? 'bg-green-900/30 text-green-400 border-green-800' :
                                                    order.status === 'Cancelled' ? 'bg-red-900/30 text-red-400 border-red-800' :
                                                        'bg-yellow-900/30 text-yellow-400 border-yellow-800'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{new Date(order.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">
                                            No recent orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    )
}

