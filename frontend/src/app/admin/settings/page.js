'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Scissors, Settings as SettingsIcon, LogOut, Save, Plus, Trash2, User, Phone } from 'lucide-react'
import axios from 'axios'

export default function AdminSettings() {
    const router = useRouter()
    const [settings, setSettings] = useState({
        shop_name: '',
        logo_url: '',
        location: '',
        shop_address: '',
        shop_email: '',
        shop_phone: '',
        facebook_url: '',
        instagram_url: '',
        twitter_url: '',
        tiktok_url: '',
        whatsapp_num: '',
        delivery_charges: 500,
        delivery_charges_active: true,
        jazzcash_active: false,
        easypaisa_active: false,
        bank_active: false,
        cod_advance_active: false,
        cod_advance_amount: 0,
        account_name: '',
        account_num: '',
        jazzcash_num: '',
        jazzcash_name: '',
        easypaisa_num: '',
        easypaisa_name: '',
        bank_num: '',
        bank_name: '',
        jazzcash_extra_info: '',
        easypaisa_extra_info: '',
        bank_extra_info: '',
        cod_extra_info: '',
        extra_info: '',
        measurement_config: []
    })
    const [categories, setCategories] = useState([])
    const [newCategory, setNewCategory] = useState('')
    const [loading, setLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('admin_token')
        if (!token) {
            router.push('/admin')
            return
        }
        fetchData()
    }, [router])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [settingsRes, categoriesRes] = await Promise.all([
                axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`),
                axios.get(`${process.env.NEXT_PUBLIC_API_URL}/categories.php`)
            ])
            if (settingsRes.data) {
                const data = settingsRes.data
                setSettings({
                    ...data,
                    shop_name: data.shop_name || '',
                    logo_url: data.logo_url || '',
                    location: data.location || '',
                    shop_address: data.shop_address || '',
                    shop_email: data.shop_email || '',
                    shop_phone: data.shop_phone || '',
                    facebook_url: data.facebook_url || '',
                    instagram_url: data.instagram_url || '',
                    twitter_url: data.twitter_url || '',
                    tiktok_url: data.tiktok_url || '',
                    whatsapp_num: data.whatsapp_num || '',
                    account_name: data.account_name || '',
                    account_num: data.account_num || '',
                    jazzcash_num: data.jazzcash_num || '',
                    jazzcash_name: data.jazzcash_name || '',
                    easypaisa_num: data.easypaisa_num || '',
                    easypaisa_name: data.easypaisa_name || '',
                    bank_num: data.bank_num || '',
                    bank_name: data.bank_name || '',
                    jazzcash_extra_info: data.jazzcash_extra_info || '',
                    easypaisa_extra_info: data.easypaisa_extra_info || '',
                    bank_extra_info: data.bank_extra_info || '',
                    cod_extra_info: data.cod_extra_info || '',
                    extra_info: data.extra_info || '',
                    delivery_charges_active: !!data.delivery_charges_active,
                    jazzcash_active: !!data.jazzcash_active,
                    easypaisa_active: !!data.easypaisa_active,
                    bank_active: !!data.bank_active,
                    cod_advance_active: !!data.cod_advance_active,
                    measurement_config: data.measurement_config || [],
                    tailor_fabric_price: data.tailor_fabric_price || 0,
                    about_us: data.about_us || ''
                })
            }
            setCategories(categoriesRes.data)
        } catch (err) {
            console.error("Fetch Error:", err)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveSettings = async () => {
        try {
            setIsSaving(true)
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`, settings)
            alert("Settings updated successfully!")
        } catch (err) {
            alert("Failed to update settings.")
        } finally {
            setIsSaving(false)
        }
    }

    const handleAddCategory = async () => {
        if (!newCategory) return
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/categories.php`, { name: newCategory })
            setNewCategory('')
            fetchData()
        } catch (err) {
            alert("Failed to add category.")
        }
    }

    const handleDeleteCategory = async (id) => {
        if (!confirm("Are you sure?")) return
        try {
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/categories.php?id=${id}`)
            fetchData()
        } catch (err) {
            alert("Failed to delete category.")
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
        <div className="min-h-screen bg-black text-white flex text-sm font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block fixed h-full">
                <h2 className="text-xl font-serif font-bold text-primary mb-8 px-2 text-center">H. Naaz Admin</h2>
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
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <SettingsIcon size={20} />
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
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight">Shop Settings</h1>
                        <p className="text-gray-500 mt-2 italic text-base">Configure your store, payment methods, and categories</p>
                    </div>
                    <button
                        onClick={handleSaveSettings}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-8 py-4 bg-primary text-black font-bold rounded-2xl hover:bg-yellow-500 shadow-xl shadow-primary/20 transition-all disabled:opacity-50 active:scale-95"
                    >
                        <Save size={20} /> {isSaving ? 'Saving...' : 'Save All Changes'}
                    </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* General Settings */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Store Identity & Location
                        </h2>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Shop Name / Website Title</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                    value={settings.shop_name}
                                    onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Shop Logo URL</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="https://example.com/logo.png"
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                        value={settings.logo_url}
                                        onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                                    />
                                    {settings.logo_url && (
                                        <div className="w-14 h-14 rounded-xl border border-zinc-700 p-1 bg-white/5 flex items-center justify-center">
                                            <img src={settings.logo_url} className="max-w-full max-h-full object-contain" alt="Logo Preview" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Shop Location (Display Name)</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                    value={settings.location}
                                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Full Physical Address</label>
                                <textarea
                                    rows="2"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary focus:outline-none transition-all"
                                    value={settings.shop_address}
                                    onChange={(e) => setSettings({ ...settings, shop_address: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="p-4 bg-zinc-800/30 rounded-2xl border border-zinc-800 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-200">Standard Delivery Charges</h3>
                                        <p className="text-xs text-gray-500">Shipping fees for all orders</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            className="w-24 bg-black border border-zinc-700 rounded-lg p-2 text-center text-primary font-bold"
                                            value={settings.delivery_charges}
                                            onChange={(e) => setSettings({ ...settings, delivery_charges: e.target.value })}
                                        />
                                        <button
                                            onClick={() => setSettings({ ...settings, delivery_charges_active: !settings.delivery_charges_active })}
                                            className={`w-12 h-6 rounded-full transition-all relative ${settings.delivery_charges_active ? 'bg-primary' : 'bg-zinc-700'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.delivery_charges_active ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-gray-200 text-sm">COD Advance Payment</h3>
                                        <p className="text-xs text-gray-500">Require small advance for Cash on Delivery</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            placeholder="Advance"
                                            className="w-24 bg-black border border-zinc-700 rounded-lg p-2 text-center text-primary font-bold"
                                            value={settings.cod_advance_amount}
                                            onChange={(e) => setSettings({ ...settings, cod_advance_amount: e.target.value })}
                                        />
                                        <button
                                            onClick={() => setSettings({ ...settings, cod_advance_active: !settings.cod_advance_active })}
                                            className={`w-12 h-6 rounded-full transition-all relative ${settings.cod_advance_active ? 'bg-primary' : 'bg-zinc-700'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.cod_advance_active ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Settings */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Payment Methods & Accounts
                        </h2>
                        <div className="space-y-6">
                            {/* Account Info */}
                            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-zinc-800">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold text-[10px]">Global Account Name</label>
                                    <input
                                        type="text"
                                        placeholder="Haris Naaz"
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-white focus:border-primary"
                                        value={settings.account_name}
                                        onChange={(e) => setSettings({ ...settings, account_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold text-[10px]">Global Account Number</label>
                                    <input
                                        type="text"
                                        placeholder="0300-1234567"
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-white focus:border-primary"
                                        value={settings.account_num}
                                        onChange={(e) => setSettings({ ...settings, account_num: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 border-t border-zinc-800 pt-6">
                                <button
                                    onClick={() => setSettings({ ...settings, jazzcash_active: !settings.jazzcash_active })}
                                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${settings.jazzcash_active ? 'bg-primary/20 border-primary text-white' : 'bg-zinc-800/20 border-zinc-800 text-gray-500'}`}
                                >
                                    <span className="font-bold">JazzCash</span>
                                    <div className={`w-8 h-4 rounded-full relative ${settings.jazzcash_active ? 'bg-primary' : 'bg-zinc-700'}`}>
                                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.jazzcash_active ? 'left-4.5' : 'left-0.5'}`}></div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setSettings({ ...settings, easypaisa_active: !settings.easypaisa_active })}
                                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${settings.easypaisa_active ? 'bg-primary/20 border-primary text-white' : 'bg-zinc-800/20 border-zinc-800 text-gray-500'}`}
                                >
                                    <span className="font-bold">EasyPaisa</span>
                                    <div className={`w-8 h-4 rounded-full relative ${settings.easypaisa_active ? 'bg-primary' : 'bg-zinc-700'}`}>
                                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.easypaisa_active ? 'left-4.5' : 'left-0.5'}`}></div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setSettings({ ...settings, bank_active: !settings.bank_active })}
                                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${settings.bank_active ? 'bg-primary/20 border-primary text-white' : 'bg-zinc-800/20 border-zinc-800 text-gray-500'}`}
                                >
                                    <span className="font-bold">Bank</span>
                                    <div className={`w-8 h-4 rounded-full relative ${settings.bank_active ? 'bg-primary' : 'bg-zinc-700'}`}>
                                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.bank_active ? 'left-4.5' : 'left-0.5'}`}></div>
                                    </div>
                                </button>
                            </div>

                            {/* Detailed Account Fields */}
                            <div className="space-y-6 pt-4">
                                {settings.jazzcash_active && (
                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 grid grid-cols-2 gap-4">
                                        <div className="col-span-2 text-[10px] font-black uppercase text-primary mb-1">JazzCash Account Details</div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">A/C Number</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.jazzcash_num} onChange={e => setSettings({ ...settings, jazzcash_num: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">A/C Name</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.jazzcash_name} onChange={e => setSettings({ ...settings, jazzcash_name: e.target.value })} />
                                        </div>
                                    </div>
                                )}
                                {settings.easypaisa_active && (
                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 grid grid-cols-2 gap-4">
                                        <div className="col-span-2 text-[10px] font-black uppercase text-primary mb-1">EasyPaisa Account Details</div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">A/C Number</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.easypaisa_num} onChange={e => setSettings({ ...settings, easypaisa_num: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">A/C Name</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.easypaisa_name} onChange={e => setSettings({ ...settings, easypaisa_name: e.target.value })} />
                                        </div>
                                    </div>
                                )}
                                {settings.bank_active && (
                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 grid grid-cols-2 gap-4">
                                        <div className="col-span-2 text-[10px] font-black uppercase text-primary mb-1">Bank Account Details</div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">Account/IBAN</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.bank_num} onChange={e => setSettings({ ...settings, bank_num: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1">Account Name</label>
                                            <input type="text" className="w-full bg-black border border-zinc-800 rounded-lg p-2 text-xs" value={settings.bank_name} onChange={e => setSettings({ ...settings, bank_name: e.target.value })} />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Payment Detailed Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className={`space-y-2 transition-all ${settings.jazzcash_active ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                    <label className="block text-[10px] uppercase font-black text-gray-500">JazzCash Instructions</label>
                                    <textarea
                                        rows="3"
                                        placeholder="Enter account details or steps..."
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-xs focus:border-primary"
                                        value={settings.jazzcash_extra_info}
                                        onChange={(e) => setSettings({ ...settings, jazzcash_extra_info: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className={`space-y-2 transition-all ${settings.easypaisa_active ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                    <label className="block text-[10px] uppercase font-black text-gray-500">EasyPaisa Instructions</label>
                                    <textarea
                                        rows="3"
                                        placeholder="Enter account details or steps..."
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-xs focus:border-primary"
                                        value={settings.easypaisa_extra_info}
                                        onChange={(e) => setSettings({ ...settings, easypaisa_extra_info: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className={`space-y-2 transition-all ${settings.bank_active ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
                                    <label className="block text-[10px] uppercase font-black text-gray-500">Bank Transfer Details</label>
                                    <textarea
                                        rows="3"
                                        placeholder="Bank Name, IBAN, SWIFT..."
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-xs focus:border-primary"
                                        value={settings.bank_extra_info}
                                        onChange={(e) => setSettings({ ...settings, bank_extra_info: e.target.value })}
                                    ></textarea>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] uppercase font-black text-gray-500">COD Account Name</label>
                                    <input
                                        type="text"
                                        placeholder="Account holder name for COD"
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-sm focus:border-primary"
                                        value={settings.cod_account_name || ''}
                                        onChange={(e) => setSettings({ ...settings, cod_account_name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] uppercase font-black text-gray-500">COD Account Number</label>
                                    <input
                                        type="text"
                                        placeholder="Account number for COD"
                                        className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-sm focus:border-primary font-mono"
                                        value={settings.cod_account_number || ''}
                                        onChange={(e) => setSettings({ ...settings, cod_account_number: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] uppercase font-black text-gray-500">Cash on Delivery (COD) Instructions</label>
                                <textarea
                                    rows="2"
                                    placeholder="Instructions for COD orders..."
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-3 text-xs focus:border-primary"
                                    value={settings.cod_extra_info}
                                    onChange={(e) => setSettings({ ...settings, cod_extra_info: e.target.value })}
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-[10px] uppercase font-black text-gray-500 mb-2">Global Checkout Footer Note</label>
                                <textarea
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-xs italic"
                                    placeholder="e.g. Please share TID screenshot for faster processing"
                                    value={settings.extra_info}
                                    onChange={(e) => setSettings({ ...settings, extra_info: e.target.value })}
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    {/* Measurement Configuration */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl xl:col-span-2">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Measurement Form Configuration
                        </h2>
                        <p className="text-gray-500 mb-6 -mt-4 text-xs">Define which measurements you want to collect from customers during checkout.</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {settings.measurement_config.map((field, index) => (
                                <div key={index} className="flex gap-4 p-4 bg-zinc-800/30 rounded-2xl border border-zinc-800 group hover:border-primary/30 transition-all">
                                    <div className="flex-1 space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-[10px] uppercase text-gray-500 mb-1 font-bold">Field ID (Unique)</label>
                                                <input
                                                    type="text"
                                                    className="w-full bg-black/60 border border-zinc-700/50 rounded-lg p-2 text-xs focus:border-primary"
                                                    value={field.id}
                                                    onChange={(e) => {
                                                        const newConfig = [...settings.measurement_config]
                                                        newConfig[index].id = e.target.value
                                                        setSettings({ ...settings, measurement_config: newConfig })
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] uppercase text-gray-500 mb-1 font-bold">Label (Public View)</label>
                                                <input
                                                    type="text"
                                                    className="w-full bg-black/60 border border-zinc-700/50 rounded-lg p-2 text-xs focus:border-primary"
                                                    value={field.label}
                                                    onChange={(e) => {
                                                        const newConfig = [...settings.measurement_config]
                                                        newConfig[index].label = e.target.value
                                                        setSettings({ ...settings, measurement_config: newConfig })
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] uppercase text-gray-500 mb-1 font-bold">Placeholder Example</label>
                                            <input
                                                type="text"
                                                className="w-full bg-black/60 border border-zinc-700/50 rounded-lg p-2 text-xs focus:border-primary"
                                                value={field.placeholder}
                                                onChange={(e) => {
                                                    const newConfig = [...settings.measurement_config]
                                                    newConfig[index].placeholder = e.target.value
                                                    setSettings({ ...settings, measurement_config: newConfig })
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newConfig = settings.measurement_config.filter((_, i) => i !== index)
                                            setSettings({ ...settings, measurement_config: newConfig })
                                        }}
                                        className="self-center p-3 bg-red-900/10 hover:bg-red-900/40 text-red-500 rounded-xl transition-all"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={() => {
                                    setSettings({
                                        ...settings,
                                        measurement_config: [
                                            ...settings.measurement_config,
                                            { id: '', label: '', placeholder: '' }
                                        ]
                                    })
                                }}
                                className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-primary hover:text-primary transition-all group"
                            >
                                <Plus size={32} className="group-hover:scale-110 transition-transform" />
                                <span className="font-bold text-sm">Add New Measurement Field</span>
                            </button>
                        </div>
                    </div>

                    {/* Contact Settings */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Public Contact Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Public Support Email</label>
                                <input
                                    type="email"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary"
                                    value={settings.shop_email}
                                    onChange={(e) => setSettings({ ...settings, shop_email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Public Phone Number</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary"
                                    value={settings.shop_phone}
                                    onChange={(e) => setSettings({ ...settings, shop_phone: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Category Management */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Product Categories
                        </h2>
                        <div className="space-y-6">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add new category (e.g., Party Wear)"
                                    className="flex-1 bg-black/40 border border-zinc-700/50 rounded-xl p-4 focus:border-primary focus:outline-none"
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                />
                                <button
                                    onClick={handleAddCategory}
                                    className="p-4 bg-zinc-800 rounded-xl hover:bg-zinc-700 text-white transition-all shadow-lg"
                                >
                                    <Plus />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {categories.map(cat => (
                                    <div key={cat.id} className="flex items-center justify-between p-3 bg-zinc-800/40 border border-zinc-800 rounded-xl group hover:border-primary/50 transition-all">
                                        <span className="font-semibold">{cat.name}</span>
                                        <button
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="text-red-900 group-hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* About Us Settings */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            About Us Settings
                        </h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">About Us Content</label>
                                <textarea
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary min-h-[200px]"
                                    value={settings.about_us}
                                    onChange={(e) => setSettings({ ...settings, about_us: e.target.value })}
                                    placeholder="Tell your customers about your mastery of craft..."
                                />
                                <p className="text-[10px] text-gray-500 mt-2 uppercase font-bold tracking-widest">This content will be displayed on the About Us page</p>
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">My Own Fabric Instructions</label>
                                <textarea
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4 text-white focus:border-primary min-h-[150px]"
                                    value={settings.my_own_fabric_instructions || ''}
                                    onChange={(e) => setSettings({ ...settings, my_own_fabric_instructions: e.target.value })}
                                    placeholder="Instructions for customers bringing their own fabric (e.g., shop address, delivery instructions)..."
                                />
                                <p className="text-[10px] text-gray-500 mt-2 uppercase font-bold tracking-widest">Shown when customer selects 'My Own Fabric' option</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
                        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-primary">
                            <span className="w-2 h-8 bg-primary rounded-full"></span>
                            Connect Social Accounts
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Facebook URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4"
                                    value={settings.facebook_url}
                                    onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Instagram URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4"
                                    value={settings.instagram_url}
                                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">Twitter URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4"
                                    value={settings.twitter_url}
                                    onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">TikTok URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4"
                                    value={settings.tiktok_url}
                                    onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2 font-bold">WhatsApp Number</label>
                                <input
                                    type="text"
                                    placeholder="+923001234567"
                                    className="w-full bg-black/40 border border-zinc-700/50 rounded-xl p-4"
                                    value={settings.whatsapp_num}
                                    onChange={(e) => setSettings({ ...settings, whatsapp_num: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

