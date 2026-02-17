'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Scissors, Settings, User, Phone, LogOut, MessageCircle, Send, Clock, CheckCircle2 } from 'lucide-react'
import axios from 'axios'

export default function AdminMessages() {
    const router = useRouter()
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(true)
    const [replyingTo, setReplyingTo] = useState(null)
    const [adminReply, setAdminReply] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        fetchMessages()
    }, [])

    const fetchMessages = async () => {
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/support.php?admin=true`)
            setMessages(res.data)
        } catch (err) {
            console.error("Failed to fetch messages")
        } finally {
            setLoading(false)
        }
    }

    const handleReply = async () => {
        if (!adminReply.trim()) return

        try {
            setIsSubmitting(true)
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/support.php`, {
                action: 'reply',
                ticket_id: replyingTo.id,
                reply: adminReply
            })
            setReplyingTo(null)
            setAdminReply('')
            fetchMessages()
            alert("Reply sent successfully!")
        } catch (err) {
            alert("Failed to send reply.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('admin_token')
        router.push('/admin')
    }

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
                    <Link href="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <User size={20} />
                        <span>Users</span>
                    </Link>
                    <Link href="/admin/messages" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <Phone size={20} />
                        <span>Support</span>
                    </Link>
                </nav>
            </aside>

            <main className="flex-1 md:ml-64 p-8">
                <div className="mb-10">
                    <h1 className="text-4xl font-serif font-black italic tracking-tighter text-primary">Support Center</h1>
                    <p className="text-gray-500 mt-1 uppercase tracking-[0.2em] text-[10px] font-black">Customer Conversations</p>
                </div>

                <div className="grid gap-6">
                    {messages.length === 0 ? (
                        <div className="text-center py-20 bg-zinc-900/50 border-2 border-dashed border-zinc-800 rounded-[3rem]">
                            <MessageCircle size={48} className="mx-auto mb-4 text-zinc-700" />
                            <p className="text-zinc-500 italic">No messages found.</p>
                        </div>
                    ) : (
                        messages.map(msg => (
                            <div key={msg.id} className={`bg-zinc-900/50 border rounded-[2rem] p-8 transition-all premium-card ${msg.status === 'replied' ? 'border-zinc-800' : 'border-primary/20 shadow-lg shadow-primary/5'}`}>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center text-primary">
                                            <User size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-white">{msg.user_name}</h3>
                                            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{msg.user_email}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] text-gray-500 font-mono mb-2 uppercase tracking-tighter">{new Date(msg.created_at).toLocaleString()}</p>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${msg.status === 'replied' ? 'bg-zinc-800 text-gray-500 border-zinc-700' : 'bg-primary/20 text-primary border-primary/30 flex items-center gap-1'}`}>
                                            {msg.status === 'replied' ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                                            {msg.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <span className="text-[10px] uppercase font-black text-primary tracking-widest bg-primary/10 px-2 py-1 rounded mb-2 inline-block">Subject</span>
                                    <h4 className="text-xl font-serif font-bold italic">{msg.subject}</h4>
                                </div>

                                <div className="bg-black/50 p-6 rounded-2xl border border-zinc-800/50 mb-6">
                                    <p className="text-gray-300 leading-relaxed italic">"{msg.message}"</p>
                                </div>

                                {msg.admin_reply ? (
                                    <div className="ml-10 p-6 bg-primary/5 rounded-2xl border border-primary/20 relative">
                                        <div className="absolute -top-3 left-6 px-2 bg-black text-[10px] font-black uppercase text-primary tracking-widest">Your Reply</div>
                                        <p className="text-primary italic">"{msg.admin_reply}"</p>
                                    </div>
                                ) : (
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => setReplyingTo(msg)}
                                            className="px-8 py-3 bg-primary text-black font-black uppercase tracking-widest rounded-xl hover:bg-yellow-500 transition-all flex items-center gap-2"
                                        >
                                            <Send size={16} /> Write Reply
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Reply Modal */}
                {replyingTo && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                        <div className="bg-zinc-950 border border-white/10 w-full max-w-xl rounded-[3rem] p-8 shadow-[0_0_100px_rgba(0,0,0,1)]">
                            <h2 className="text-2xl font-serif font-bold text-primary italic mb-6">Reply to {replyingTo.user_name}</h2>
                            <div className="bg-white/5 p-4 rounded-2xl mb-6 text-xs italic text-gray-400">
                                "{replyingTo.message}"
                            </div>
                            <textarea
                                className="w-full bg-black border border-zinc-800 rounded-2xl p-6 text-white text-sm focus:border-primary outline-none min-h-[200px]"
                                placeholder="Write your professional response here..."
                                value={adminReply}
                                onChange={(e) => setAdminReply(e.target.value)}
                            />
                            <div className="flex gap-4 mt-8">
                                <button
                                    onClick={() => setReplyingTo(null)}
                                    className="flex-1 py-4 bg-zinc-900 text-gray-400 font-black uppercase tracking-widest rounded-2xl hover:bg-zinc-800 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReply}
                                    disabled={isSubmitting}
                                    className="flex-[2] py-4 bg-primary text-black font-black uppercase tracking-widest rounded-2xl hover:bg-yellow-500 transition-all shadow-lg shadow-primary/10"
                                >
                                    {isSubmitting ? 'Sending...' : 'Send Response'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

