'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, ShoppingBag, Scissors, LogOut, Plus, Edit, Trash2, Settings, User, Phone } from 'lucide-react'
import axios from 'axios'

export default function AdminProducts() {
    const router = useRouter()
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [newProduct, setNewProduct] = useState({
        name: '',
        category: 'Men',
        price: '',
        image_url: '',
        description: '',
        images: [],
        fabrics: [],
        colors: [],
        color_names: []
    })
    const [extraImageUrl, setExtraImageUrl] = useState('')
    const [tempColor, setTempColor] = useState('#000000')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            setLoading(true)
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/products.php`)
            setProducts(res.data)
            setError('')
        } catch (err) {
            setError('Failed to fetch designs')
        } finally {
            setLoading(false)
        }
    }

    const addExtraImage = () => {
        if (extraImageUrl && !newProduct.images.includes(extraImageUrl)) {
            setNewProduct({ ...newProduct, images: [...newProduct.images, extraImageUrl] })
            setExtraImageUrl('')
        }
    }

    const removeExtraImage = (url) => {
        setNewProduct({ ...newProduct, images: newProduct.images.filter(img => img !== url) })
    }

    const handleAddProduct = async () => {
        if (!newProduct.name || !newProduct.price) {
            alert("Name and Price are required.")
            return
        }

        try {
            setIsSubmitting(true)
            if (editingProduct) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/products.php`, { ...newProduct, id: editingProduct.id })
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/products.php`, newProduct)
            }
            setShowModal(false)
            setEditingProduct(null)
            setNewProduct({ name: '', category: 'Men', price: '', image_url: '', description: '', images: [], fabrics: [], colors: [] })
            fetchProducts()
        } catch (err) {
            alert(editingProduct ? "Failed to update design." : "Failed to add design.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleEdit = (product) => {
        setEditingProduct(product)
        setNewProduct({
            name: product.name,
            category: product.category,
            price: product.price,
            image_url: product.image_url,
            description: product.description || '',
            images: product.images || [],
            fabrics: product.fabrics || [],
            colors: product.colors || [],
            color_names: product.color_names || []
        })
        setShowModal(true)
    }

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this design?')) {
            try {
                await axios.delete(`/api/products.php?id=${id}`)
                fetchProducts()
            } catch (err) {
                alert("Failed to delete design.")
            }
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_user')
        router.push('/admin')
    }

    return (
        <div className="min-h-screen bg-black text-white flex">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 hidden md:block fixed h-full text-sm">
                <h2 className="text-xl font-serif font-bold text-primary mb-8 px-2">H. Naaz Admin</h2>
                <nav className="space-y-2">
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <LayoutDashboard size={20} />
                        <span>Overview</span>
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
                    <Link href="/admin/orders" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-zinc-800 hover:text-white rounded-lg transition-colors">
                        <ShoppingBag size={20} />
                        <span>Orders</span>
                    </Link>
                    <Link href="/admin/products" className="flex items-center gap-3 px-4 py-3 bg-zinc-800 text-white rounded-lg">
                        <Scissors size={20} />
                        <span>Products/Designs</span>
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
                        <h1 className="text-3xl font-bold">Manage Designs</h1>
                        <p className="text-gray-500 text-sm mt-1">Catalog of all stitching designs and products</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-primary text-black font-bold rounded-xl hover:bg-yellow-500 shadow-lg shadow-primary/10 transition-all"
                    >
                        <Plus size={18} /> Add New Design
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : error ? (
                    <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-xl border border-red-900/20">
                        {error}
                        <button onClick={fetchProducts} className="block mx-auto mt-4 text-primary hover:underline">Retry</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product) => (
                            <div key={product.id} className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden group hover:border-zinc-700 transition-all">
                                <div className="h-56 overflow-hidden relative">
                                    <div
                                        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                                        style={{ backgroundImage: `url('${product.image_url || 'https://images.unsplash.com/photo-1598460599525-4672666ea317?q=80&w=1974&auto=format&fit=crop'}')` }}
                                    />
                                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-xs text-primary font-bold">
                                        ₨ {parseFloat(product.price).toLocaleString()}
                                    </div>
                                    {product.images?.length > 1 && (
                                        <div className="absolute bottom-2 right-2 px-2 py-1 bg-primary text-black rounded text-[10px] font-black uppercase">
                                            {product.images.length} Images
                                        </div>
                                    )}
                                </div>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="text-lg font-bold truncate pr-2">{product.name}</h3>
                                    </div>
                                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-4 font-semibold">{product.category}</p>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(product)}
                                            className="flex-1 py-2.5 bg-zinc-800 rounded-lg hover:bg-zinc-700 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                                        >
                                            <Edit size={16} /> Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="px-3 py-2.5 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 flex items-center justify-center border border-red-900/30 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {products.length === 0 && (
                            <div className="col-span-full text-center py-20 text-gray-600 italic border-2 border-dashed border-zinc-800 rounded-xl">
                                No designs found. Click "Add New Design" to get started.
                            </div>
                        )}
                    </div>
                )}

                {/* Add Product Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl premium-card">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                {editingProduct ? <Edit className="text-primary" /> : <Plus className="text-primary" />}
                                {editingProduct ? 'Edit Design' : 'Add New Design'}
                            </h2>
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2 md:col-span-1">
                                        <label className="block text-xs uppercase font-black text-gray-500 mb-2 ml-1">Design Name</label>
                                        <input
                                            type="text"
                                            className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none"
                                            value={newProduct.name}
                                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-2 md:col-span-1">
                                        <label className="block text-xs uppercase font-black text-gray-500 mb-2 ml-1">Price (PKR)</label>
                                        <input
                                            type="number"
                                            className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none font-mono"
                                            value={newProduct.price}
                                            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2 md:col-span-1">
                                        <label className="block text-xs uppercase font-black text-gray-500 mb-2 ml-1">Category</label>
                                        <select
                                            className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none appearance-none"
                                            value={newProduct.category}
                                            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                        >
                                            <option>Men</option>
                                            <option>Women</option>
                                            <option>Groom</option>
                                            <option>Bridal</option>
                                        </select>
                                    </div>
                                    <div className="col-span-2 md:col-span-1">
                                        <label className="block text-xs uppercase font-black text-gray-500 mb-2 ml-1">Primary Image URL</label>
                                        <input
                                            type="text"
                                            className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none text-xs"
                                            value={newProduct.image_url}
                                            onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase font-black text-gray-500 mb-3 ml-1">Additional Gallery Images</label>
                                    <div className="flex gap-2 mb-4">
                                        <input
                                            type="text"
                                            placeholder="Paste image URL here..."
                                            className="flex-1 bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none text-xs"
                                            value={extraImageUrl}
                                            onChange={(e) => setExtraImageUrl(e.target.value)}
                                        />
                                        <button
                                            onClick={addExtraImage}
                                            className="p-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-primary transition-all"
                                        >
                                            <Plus size={24} />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-4 gap-3">
                                        {newProduct.images.map((url, idx) => (
                                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-800 group">
                                                <img src={url} className="w-full h-full object-cover" />
                                                <button
                                                    onClick={() => removeExtraImage(url)}
                                                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase font-black text-gray-500 mb-2 ml-1">Description</label>
                                    <textarea
                                        rows="3"
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-4 text-white focus:border-primary focus:outline-none"
                                        value={newProduct.description}
                                        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                    ></textarea>
                                </div>

                                {/* Fabric Options */}
                                <div className="border-t border-zinc-800 pt-6">
                                    <label className="block text-xs uppercase font-black text-primary mb-4 ml-1">Fabric Options (2-3 recommended)</label>
                                    {newProduct.fabrics.map((fabric, idx) => (
                                        <div key={idx} className="mb-4 p-4 bg-zinc-800/30 rounded-2xl border border-zinc-800">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-xs font-bold text-gray-400">Fabric Option {idx + 1}</span>
                                                <button
                                                    onClick={() => {
                                                        const newFabrics = newProduct.fabrics.filter((_, i) => i !== idx)
                                                        setNewProduct({ ...newProduct, fabrics: newFabrics })
                                                    }}
                                                    className="text-red-400 hover:text-red-300"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 mb-3">
                                                <div>
                                                    <label className="block text-[10px] uppercase text-gray-500 mb-1">Fabric Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Premium Cotton"
                                                        className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-sm text-white"
                                                        value={fabric.name || ''}
                                                        onChange={(e) => {
                                                            const newFabrics = [...newProduct.fabrics]
                                                            newFabrics[idx].name = e.target.value
                                                            setNewProduct({ ...newProduct, fabrics: newFabrics })
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase text-gray-500 mb-1">Extra Price (PKR)</label>
                                                    <input
                                                        type="number"
                                                        placeholder="1500"
                                                        className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-sm text-white font-mono"
                                                        value={fabric.price || ''}
                                                        onChange={(e) => {
                                                            const newFabrics = [...newProduct.fabrics]
                                                            newFabrics[idx].price = e.target.value
                                                            setNewProduct({ ...newProduct, fabrics: newFabrics })
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-[10px] uppercase text-gray-500 mb-1">Description</label>
                                                <input
                                                    type="text"
                                                    placeholder="High quality cotton fabric"
                                                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-sm text-white"
                                                    value={fabric.description || ''}
                                                    onChange={(e) => {
                                                        const newFabrics = [...newProduct.fabrics]
                                                        newFabrics[idx].description = e.target.value
                                                        setNewProduct({ ...newProduct, fabrics: newFabrics })
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    {newProduct.fabrics.length < 3 && (
                                        <button
                                            onClick={() => {
                                                setNewProduct({
                                                    ...newProduct,
                                                    fabrics: [...newProduct.fabrics, { name: '', price: '', description: '' }]
                                                })
                                            }}
                                            className="w-full py-3 border-2 border-dashed border-zinc-800 rounded-2xl text-gray-500 hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={18} /> Add Fabric Option
                                        </button>
                                    )}
                                </div>

                                {/* Color Options */}
                                <div className="border-t border-zinc-800 pt-6">
                                    <label className="block text-xs uppercase font-black text-primary mb-4 ml-1">Available Colors</label>
                                    <div className="space-y-3 mb-4">
                                        {newProduct.color_names.map((colorObj, idx) => (
                                            <div key={idx} className="flex items-center gap-3 bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                                                <div
                                                    className="w-12 h-12 rounded-xl border-2 border-zinc-700 flex-shrink-0"
                                                    style={{ backgroundColor: colorObj.color }}
                                                />
                                                <input
                                                    type="text"
                                                    value={colorObj.name}
                                                    onChange={(e) => {
                                                        const newColorNames = [...newProduct.color_names]
                                                        newColorNames[idx].name = e.target.value
                                                        setNewProduct({ ...newProduct, color_names: newColorNames })
                                                    }}
                                                    placeholder="Color Name (e.g., Red, Blue)"
                                                    className="flex-1 bg-black/40 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:border-primary outline-none"
                                                />
                                                <button
                                                    onClick={() => {
                                                        const newColorNames = newProduct.color_names.filter((_, i) => i !== idx)
                                                        const newColors = newProduct.colors.filter((_, i) => i !== idx)
                                                        setNewProduct({ ...newProduct, color_names: newColorNames, colors: newColors })
                                                    }}
                                                    className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}

                                        {/* New Color Picker UX */}
                                        <div className="flex items-center gap-3 bg-zinc-900/30 p-3 rounded-xl border-2 border-dashed border-zinc-800">
                                            <input
                                                type="color"
                                                className="w-12 h-12 rounded-xl border-2 border-zinc-700 cursor-pointer bg-transparent"
                                                value={tempColor}
                                                onChange={(e) => setTempColor(e.target.value)}
                                            />
                                            <div className="flex-1">
                                                <p className="text-xs text-gray-500 mb-1">Select a color and click OK to add</p>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full border border-white/20" style={{ backgroundColor: tempColor }}></div>
                                                    <span className="text-xs font-mono uppercase text-gray-400">{tempColor}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    if (!newProduct.colors.includes(tempColor)) {
                                                        setNewProduct({
                                                            ...newProduct,
                                                            colors: [...newProduct.colors, tempColor],
                                                            color_names: [...newProduct.color_names, { color: tempColor, name: '' }]
                                                        })
                                                    }
                                                }}
                                                className="bg-primary text-black px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-yellow-500 transition-colors"
                                            >
                                                OK
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4 border-t border-zinc-800">
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-zinc-800 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={isSubmitting}
                                        onClick={handleAddProduct}
                                        className="flex-2 py-4 bg-primary text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all disabled:opacity-50"
                                    >
                                        {isSubmitting ? 'Saving...' : 'Add Design to catalog'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

