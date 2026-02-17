'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Scissors, Settings, User, Phone, LogOut, Search, Mail, MessageSquare } from 'lucide-react'
import axios from 'axios'

export default function AdminUsers() {
    const router = useRouter()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users.php`)
            setUsers(res.data)
        } catch (err) {
            console.error("Failed to fetch users")
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('admin_token')
        router.push('/admin')
    }

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.phone?.includes(searchTerm)
    )

    if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>

    return (
        <div className="min-h-screen bg-black text-white flex text-sm">
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block fixed h-full">
                <h2 className="text-xl font-serif font-bold text-primary mb-8 px-2">H. Naaz Admin</h2>
                <nav className="space-y-2">
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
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
                    <Link href="/admin/users" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <User size={20} />
                        <span>Users</span>
                    </Link>
                    <Link href="/admin/messages" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <Phone size={20} />
                        <span>Support</span>
                    </Link>
                </nav>
            </aside>

            <main className="flex-1 md:ml-64 p-8">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-4xl font-serif font-black italic tracking-tighter text-primary">Registered Customers</h1>
                        <p className="text-gray-500 mt-1 uppercase tracking-[0.2em] text-[10px] font-black">Database Intelligence</p>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, email, phone..."
                            className="bg-zinc-900 border border-zinc-800 rounded-2xl py-3 pl-12 pr-6 w-80 focus:border-primary outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-[2rem] overflow-hidden shadow-2xl">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-zinc-800 bg-black/50">
                                <th className="px-8 py-5 text-[10px] uppercase font-black text-gray-500 tracking-widest">Customer Info</th>
                                <th className="px-8 py-5 text-[10px] uppercase font-black text-gray-500 tracking-widest">Contact details</th>
                                <th className="px-8 py-5 text-[10px] uppercase font-black text-gray-500 tracking-widest">Joined On</th>
                                <th className="px-8 py-5 text-[10px] uppercase font-black text-gray-500 tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-base">{user.name}</p>
                                                <p className="text-[10px] text-gray-500 font-mono">ID: #{user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                <Mail size={12} className="text-primary" />
                                                <span>{user.email}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                <Phone size={12} className="text-primary" />
                                                <span>{user.phone}</span>
                                            </div>
                                            {user.whatsapp && (
                                                <div className="flex items-center gap-2 text-[10px] text-green-500/80 font-bold uppercase">
                                                    <MessageSquare size={10} />
                                                    <span>WhatsApp: {user.whatsapp}</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <p className="text-gray-500 text-xs font-mono">{new Date(user.created_at).toLocaleDateString()}</p>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <a href={`mailto:${user.email}`} className="p-2 bg-zinc-800 hover:bg-primary hover:text-black rounded-lg transition-all"><Mail size={14} /></a>
                                            <a href={`https://wa.me/${user.whatsapp || user.phone}`} target="_blank" className="p-2 bg-zinc-800 hover:bg-green-600 hover:text-white rounded-lg transition-all"><MessageSquare size={14} /></a>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    )
}

