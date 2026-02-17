'use client'

import Navbar from '../../components/Navbar'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard, Phone, MapPin, Info, CheckCircle, Upload, Wallet, Truck } from 'lucide-react'

function OrderContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const [settings, setSettings] = useState(null)
    const [step, setStep] = useState(1)
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        whatsapp: '',
        email: '',
        city: '',
        address: '',
        garmentType: 'Suit',
        fabricOption: 'Customer', // 'Customer' or 'Tailor'
        stitchingPrice: 0,
        fabricPrice: 0,
        measurements: {},
        expectedDate: '',
        paymentMethod: 'COD',
        transactionId: '',
        screenshot: '',
        productId: null,
        productName: '',
        productImage: '',
        color: '',
        fabricSelected: '',
        notes: ''
    })
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [isUploading, setIsUploading] = useState(false)

    useEffect(() => {
        // Authenticated user check
        const user = localStorage.getItem('user')
        if (!user) {
            router.push('/login?redirect=/order')
            return
        }

        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/settings.php`).then(res => {
            setSettings(res.data)
            // Initialize measurements from config if not already set
            if (res.data.measurement_config) {
                const initialMeasures = {}
                res.data.measurement_config.forEach(m => initialMeasures[m.id] = '')
                setFormData(prev => ({ ...prev, measurements: initialMeasures }))
            }
        })

        // Fetch products for design selection
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/products.php`).then(res => setProducts(res.data))

        const pId = searchParams.get('productId')
        const pName = searchParams.get('productName')
        const pPrice = searchParams.get('price')
        const pImg = searchParams.get('image')
        const fabricName = searchParams.get('fabricName')
        const fabricPrice = searchParams.get('fabricPrice')
        const colorName = searchParams.get('colorName')
        const color = searchParams.get('color')
        const fabricSourceParam = searchParams.get('fabricSource') // 'tailor' or 'customer'

        if (pName) {
            setFormData(prev => ({
                ...prev,
                garmentType: pName,
                productName: pName,
                productId: pId,
                productImage: pImg || '',
                stitchingPrice: pPrice ? parseFloat(pPrice) : 4500,
                fabricSelected: fabricName || '',
                fabricPrice: fabricPrice ? parseFloat(fabricPrice) : 0,
                color: colorName || color || '',
                fabricOption: fabricSourceParam === 'customer' ? 'Customer' : 'Tailor'
            }))
            // If fabric source is 'customer', or if 'tailor' and color is selected, we have enough info to skip Step 3
            // So we can technically start at Step 2, and when they click Next on Step 2, we jump to Step 4?
            // Or better: valid info -> setStep(2).
            setStep(2)
        }
    }, [searchParams])

    const handleChange = (e) => {
        const { name, value } = e.target
        if (name.includes('.')) {
            const [parent, child] = name.split('.')
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }))
        } else {
            setFormData({ ...formData, [name]: value })
        }
    }

    const handleFileUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        setIsUploading(true)
        const uploadData = new FormData()
        uploadData.append('file', file)

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload.php`, uploadData)
            setFormData(prev => ({ ...prev, screenshot: res.data.url }))
        } catch (err) {
            alert("Failed to upload screenshot.")
        } finally {
            setIsUploading(false)
        }
    }

    const calculateTotal = () => {
        let total = parseFloat(formData.stitchingPrice) + parseFloat(formData.fabricPrice)
        if (settings?.delivery_charges_active) {
            total += parseInt(settings.delivery_charges)
        }
        return total
    }

    const handleSubmit = async (e) => {
        if (e) e.preventDefault()
        if (!validateStep(6)) return
        setLoading(true)
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}')
            const orderData = {
                user_id: user.id || 1,
                customer_whatsapp: formData.whatsapp,
                customer_address: `${formData.city}, ${formData.address}`,
                product_id: formData.productId,
                fabric_option: formData.fabricOption,
                stitching_price: formData.stitchingPrice,
                fabric_price: formData.fabricPrice,
                measurement_details: formData.measurements,
                total_amount: calculateTotal(),
                advance_paid: formData.paymentMethod === 'COD' ? (parseInt(settings?.delivery_charges || 0) + parseInt(settings?.cod_advance_amount || 0)) : calculateTotal(),
                payment_method: formData.paymentMethod,
                transaction_id: formData.transactionId,
                payment_screenshot: formData.screenshot,
                expected_date: formData.expectedDate,
                color: formData.color,
                fabric_selected: formData.fabricSelected,
                notes: formData.notes,
                status: 'Pending'
            }

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/orders.php`, orderData)
            setStep(7) // Success Step
        } catch (error) {
            alert('Failed to place order. Please check your connection.')
        } finally {
            setLoading(false)
        }
    }

    const [activeImageIdx, setActiveImageIdx] = useState(0)

    const getSelectedProduct = () => {
        return products.find(p => p.id === formData.productId) || { images: formData.productImage ? [formData.productImage] : [] }
    }

    const validateStep = (s) => {
        if (s === 1) return formData.productId !== null
        if (s === 2) return formData.name && formData.phone && formData.whatsapp && formData.city && formData.address
        if (s === 4) {
            const config = settings?.measurement_config || []
            return config.every(m => formData.measurements[m.id])
        }
        if (s === 5) return formData.expectedDate !== ''
        if (s === 6) {
            const isAdvanceRequired = formData.paymentMethod === 'COD' && (settings?.cod_advance_active || settings?.delivery_charges_active)
            if (formData.paymentMethod === 'COD' && !isAdvanceRequired) return true
            return formData.transactionId && formData.screenshot
        }
        return true
    }

    const nextStep = () => {
        if (validateStep(step)) {
            // Logic to skip Step 3 if Fabric Info is already populated from URL
            if (step === 2) {
                // If we are at Step 2 (Info) and going to Step 3 (Fabric)
                // Check if we already have fabric info
                const fabricSourceParam = searchParams.get('fabricSource')
                if (fabricSourceParam) {
                    // We have pre-filled info. Skip Step 3 and go to Step 4 (Measurements)
                    setStep(4)
                    return
                }
            }
            setStep(s => s + 1)
        }
        else alert("Please fill all required fields before proceeding.")
    }
    const prevStep = () => {
        if (step === 4) {
            // If coming back from Measurements, checks if we should skip back to Step 2
            const fabricSourceParam = searchParams.get('fabricSource')
            if (fabricSourceParam) {
                setStep(2)
                return
            }
        }
        setStep(s => s - 1)
    }

    const renderStep = () => {
        switch (step) {
            case 1: // Design Selection
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="text-center mb-8">
                            <h3 className="text-3xl font-black italic tracking-tighter text-primary uppercase">Choose Your Design</h3>
                            <p className="text-gray-500 text-xs uppercase tracking-widest mt-2">Select a style to begin your custom stitching order</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {products.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => {
                                        setFormData({
                                            ...formData,
                                            productId: p.id,
                                            productName: p.name,
                                            productImage: p.image_url,
                                            stitchingPrice: parseFloat(p.price) || 4500
                                        })
                                        nextStep()
                                    }}
                                    className={`group relative aspect-[3/4] rounded-[2rem] overflow-hidden border-2 transition-all ${formData.productId === p.id ? 'border-primary ring-4 ring-primary/20' : 'border-zinc-800 hover:border-zinc-600'}`}
                                >
                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                                    <div className="absolute bottom-4 left-4 right-4 text-left">
                                        <div className="bg-primary/90 text-black text-[10px] font-black px-2 py-1 rounded inline-block mb-1">
                                            Rs. {parseFloat(p.price).toLocaleString()}
                                        </div>
                                        <p className="text-sm font-bold text-white leading-tight">{p.name}</p>
                                    </div>
                                    {formData.productId === p.id && (
                                        <div className="absolute top-4 right-4 bg-primary text-black p-1.5 rounded-full shadow-lg">
                                            <CheckCircle size={16} />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )
            case 2: // Customer Info
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-xl font-bold italic tracking-tighter text-primary">2. Personal Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-gray-500">Full Name</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none" required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-gray-500">City / Region</label>
                                <input type="text" name="city" placeholder="e.g. Lahore, Islamabad" value={formData.city} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none" required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-gray-500">Phone</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none" required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-gray-500">WhatsApp</label>
                                <input type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none" required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase font-black text-gray-500">Full Home Address</label>
                            <textarea name="address" rows="2" value={formData.address} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none" required></textarea>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px]">Back</button>
                            <button onClick={nextStep} className="flex-[2] py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Next: fabric Selection</button>
                        </div>
                    </motion.div>
                )
            case 3: // Fabric Choice
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-xl font-bold italic tracking-tighter text-primary">3. Fabric Selection</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setFormData({ ...formData, fabricOption: 'Customer', fabricPrice: 0 })}
                                className={`p-6 rounded-3xl border transition-all text-left ${formData.fabricOption === 'Customer' ? 'bg-primary/20 border-primary' : 'bg-black/50 border-zinc-800'}`}
                            >
                                <p className="font-black text-lg">My Own Fabric</p>
                                <p className="text-[10px] text-gray-500 mt-1 uppercase">Send us your fabric (Stitching Only)</p>
                                <p className="mt-4 font-bold text-white">PKR 0.00 Extra</p>
                            </button>
                            <button
                                onClick={() => setFormData({ ...formData, fabricOption: 'Tailor', fabricPrice: parseFloat(settings?.tailor_fabric_price || 0) })}
                                className={`p-6 rounded-3xl border transition-all text-left ${formData.fabricOption === 'Tailor' ? 'bg-primary/20 border-primary' : 'bg-black/50 border-zinc-800'}`}
                            >
                                <p className="font-black text-lg">H. Naaz Fabric</p>
                                <p className="text-[10px] text-gray-500 mt-1 uppercase">Premium fabric provided by us</p>
                                <p className="mt-4 font-bold text-primary">PKR {parseFloat(settings?.tailor_fabric_price || 0).toLocaleString()} Extra</p>
                            </button>
                        </div>

                        {formData.fabricOption === 'Tailor' && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 mt-4">
                                <label className="text-[10px] uppercase font-black text-gray-500">Fabric Color Preference</label>
                                <input
                                    type="text"
                                    name="color"
                                    value={formData.color}
                                    onChange={handleChange}
                                    placeholder="e.g. Navy Blue, Maroon, Soft Pink"
                                    className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none"
                                />
                                <p className="text-[10px] text-zinc-600 italic">Please describe the exact shade you want for your suit.</p>
                            </motion.div>
                        )}
                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px]">Back</button>
                            <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-black rounded-2xl font-black uppercase text-[10px]">Next: Measurements</button>
                        </div>
                    </motion.div>
                )
            case 4: // Measurements
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold italic tracking-tighter text-primary">4. Body Measurements (Inches)</h3>
                            <span className="text-[10px] bg-zinc-800 px-3 py-1 rounded-full text-gray-500 font-bold uppercase">Manual Input</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {(settings?.measurement_config || []).map(m => (
                                <div key={m.id} className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-600 ml-1">{m.label}</label>
                                    <input
                                        type="text"
                                        name={`measurements.${m.id}`}
                                        value={formData.measurements[m.id] || ''}
                                        onChange={handleChange}
                                        placeholder={m.placeholder}
                                        className="w-full bg-black border border-zinc-800 rounded-2xl p-5 text-center focus:border-primary outline-none font-bold text-lg"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px]">Back</button>
                            <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-black rounded-2xl font-black uppercase text-[10px]">Next: Scheduling</button>
                        </div>
                    </motion.div>
                )
            case 5: // Date & Notes
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-xl font-bold italic tracking-tighter text-primary">5. Schedule & Notes</h3>
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase font-black text-gray-500">I need this order by:</label>
                            <input
                                type="date" name="expectedDate"
                                value={formData.expectedDate} onChange={handleChange}
                                className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase font-black text-gray-500">Special Instructions / Additional Notes</label>
                            <textarea
                                name="notes" rows="4" value={formData.notes} onChange={handleChange}
                                className="w-full bg-black border border-zinc-800 rounded-2xl p-4 focus:border-primary outline-none"
                                placeholder="Any specific requirements for stitching, buttons, or pocket designs..."
                            ></textarea>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px]">Back</button>
                            <button onClick={nextStep} className="flex-[2] py-4 bg-primary text-black rounded-2xl font-black uppercase text-[10px]">Next: Payment</button>
                        </div>
                    </motion.div>
                )
            case 6: // Payment
                const activeMethods = [
                    { id: 'COD', label: 'Cash on Delivery', icon: <Truck size={20} />, active: true, extra: settings?.cod_extra_info },
                    { id: 'JazzCash', label: 'JazzCash', active: settings?.jazzcash_active, extra: settings?.jazzcash_extra_info },
                    { id: 'EasyPaisa', label: 'EasyPaisa', active: settings?.easypaisa_active, extra: settings?.easypaisa_extra_info },
                    { id: 'Bank', label: 'Bank Transfer', active: settings?.bank_active, extra: settings?.bank_extra_info },
                ]
                const isAdvanceRequired = settings?.cod_advance_active || settings?.delivery_charges_active
                const deliveryVal = parseInt(settings?.delivery_charges || 0)
                const advanceVal = parseInt(settings?.cod_advance_amount || 0)

                const amountToPayNow = formData.paymentMethod === 'COD'
                    ? (deliveryVal + advanceVal)
                    : calculateTotal()

                const remainingAmount = calculateTotal() - amountToPayNow
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                        <h3 className="text-xl font-bold italic tracking-tighter text-primary uppercase">6. Payment Information</h3>

                        <div className="p-6 bg-zinc-900 rounded-[2rem] border border-zinc-800 space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] uppercase font-black text-gray-500">Abhi Ada Karain (Pay Now)</p>
                                    <p className="text-3xl font-black text-primary italic">Rs. {amountToPayNow.toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] uppercase font-black text-gray-500">Method</p>
                                    <p className="text-xs font-bold text-white">{formData.paymentMethod === 'COD' ? 'Delivery Charges' : 'Full Payment'}</p>
                                </div>
                            </div>

                            {formData.paymentMethod === 'COD' && remainingAmount > 0 && (
                                <div className="pt-4 border-t border-zinc-800">
                                    <div className="flex items-center justify-between text-zinc-500">
                                        <p className="text-[10px] uppercase font-bold">Baqi Payment (On Delivery)</p>
                                        <p className="font-bold">Rs. {remainingAmount.toLocaleString()}</p>
                                    </div>
                                    <p className="text-[10px] text-primary italic mt-1 font-bold">Aap ne baqi Rs. {remainingAmount.toLocaleString()} suite milne par dene hain.</p>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {activeMethods.filter(m => m.id === 'COD' || m.active).map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => setFormData({ ...formData, paymentMethod: m.id, transactionId: '', screenshot: '' })}
                                    className={`p-4 rounded-3xl border transition-all flex flex-col items-center gap-2 ${formData.paymentMethod === m.id ? 'bg-primary border-primary text-black' : 'bg-black border-zinc-800 text-gray-400'}`}
                                >
                                    {m.id === 'COD' ? <Truck size={20} /> : <Wallet size={20} />}
                                    <span className="font-bold text-xs uppercase">{m.label}</span>
                                </button>
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            {formData.paymentMethod !== 'COD' ? (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-6 bg-primary/10 rounded-3xl border border-primary/30 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase font-black text-primary">Account Owner</p>
                                            <p className="text-white font-bold">
                                                {formData.paymentMethod === 'JazzCash' ? settings?.jazzcash_name :
                                                    formData.paymentMethod === 'EasyPaisa' ? settings?.easypaisa_name :
                                                        formData.paymentMethod === 'Bank' ? settings?.bank_name :
                                                            settings?.account_name}
                                            </p>
                                        </div>
                                        <div className="text-right space-y-1">
                                            <p className="text-[10px] uppercase font-black text-primary">Account Number</p>
                                            <p className="text-white font-mono font-bold">
                                                {formData.paymentMethod === 'JazzCash' ? settings?.jazzcash_num :
                                                    formData.paymentMethod === 'EasyPaisa' ? settings?.easypaisa_num :
                                                        formData.paymentMethod === 'Bank' ? settings?.bank_num :
                                                            settings?.account_num}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-[11px] text-primary font-bold bg-primary/5 p-3 rounded-xl border border-primary/10 mb-4">
                                        {activeMethods.find(m => m.id === formData.paymentMethod)?.extra || settings?.extra_info}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1 text-center">
                                            <label className="text-[10px] uppercase font-black text-zinc-600">Transaction ID (TID)</label>
                                            <input type="text" name="transactionId" value={formData.transactionId} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-xl p-3 focus:border-primary outline-none font-mono" placeholder="Enter TID" required />
                                        </div>
                                        <div className="space-y-1 text-center">
                                            <label className="text-[10px] uppercase font-black text-zinc-600">Proof Screenshot</label>
                                            <div className="relative h-[48px]">
                                                <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                                <div className="absolute inset-0 bg-white/5 border border-dashed border-zinc-700 rounded-xl flex items-center justify-center text-[10px] uppercase font-black">
                                                    {isUploading ? 'Uploading...' : formData.screenshot ? 'File Attached ✔' : 'Upload Screenshot'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (settings?.cod_advance_active || settings?.delivery_charges_active) ? (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-6 bg-yellow-500/10 rounded-3xl border border-yellow-500/30 space-y-4">
                                    <div className="flex items-center gap-4 text-yellow-500">
                                        <Info size={20} />
                                        <p className="text-xs font-bold leading-tight uppercase tracking-tight">
                                            Advance payment of <span className="text-white">₨ {amountToPayNow}</span> is required {settings?.delivery_charges_active ? '(including delivery)' : ''}.
                                        </p>
                                    </div>
                                    {(settings?.cod_account_name || settings?.cod_account_number) && (
                                        <div className="p-4 bg-black/40 rounded-2xl border border-zinc-800">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-yellow-500/50">Account Name</p>
                                                    <p className="text-white font-bold text-sm">{settings?.cod_account_name || 'N/A'}</p>
                                                </div>
                                                <div className="text-right space-y-1">
                                                    <p className="text-[10px] uppercase font-black text-yellow-500/50">Account Number</p>
                                                    <p className="text-white font-mono font-bold text-sm">{settings?.cod_account_number || 'N/A'}</p>
                                                </div>
                                            </div>
                                            {settings?.cod_extra_info && (
                                                <p className="text-[10px] text-gray-400 italic mt-2">{settings.cod_extra_info}</p>
                                            )}
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-black text-yellow-500/50 ml-1">Advance Transaction ID</label>
                                            <input type="text" name="transactionId" value={formData.transactionId} onChange={handleChange} className="w-full bg-black border border-zinc-800 rounded-xl p-3 focus:border-primary outline-none text-xs" placeholder="Advance TID" required />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-black text-yellow-500/50 ml-1">Payment Proof</label>
                                            <div className="relative h-[48px]">
                                                <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                                <div className="absolute inset-0 border border-dashed border-zinc-700 rounded-xl flex items-center justify-center text-[10px] text-gray-500 font-bold">
                                                    {isUploading ? '...' : formData.screenshot ? 'Screenshot Attached ✔' : 'Upload Screenshot'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 bg-green-500/5 rounded-3xl border border-green-500/10 flex items-center gap-4 text-green-500/50">
                                    <CheckCircle size={20} />
                                    <p className="text-[10px] uppercase font-bold tracking-widest">No advance payment required for this order.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="flex gap-4">
                            <button onClick={prevStep} className="flex-1 py-4 border border-zinc-800 rounded-2xl font-black uppercase text-[10px]">Back</button>
                            <button onClick={handleSubmit} disabled={loading || isUploading} className="flex-[2] py-4 bg-primary text-black rounded-2xl font-black uppercase text-[10px] shadow-2xl shadow-primary/20">
                                {loading ? 'Processing...' : 'Place Secure Order'}
                            </button>
                        </div>
                    </motion.div>
                )
            case 7: // Success
                return (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 space-y-6">
                        <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-10 border-4 border-primary">
                            <CheckCircle size={48} className="text-primary" />
                        </div>
                        <h2 className="text-5xl font-black italic tracking-tighter">ORDER PLACED</h2>
                        <p className="text-gray-400 max-w-sm mx-auto uppercase tracking-widest text-[10px] leading-relaxed">
                            Your order for <span className="text-white font-bold">{formData.productName}</span> has been securely received.
                            Expect a call from our master tailors at <span className="text-white font-bold">{formData.phone}</span> shortly.
                        </p>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-10">
                            <Link href="/dashboard" className="px-10 py-4 bg-primary text-black font-black uppercase text-[10px] tracking-widest rounded-2xl w-full md:w-auto">View Order History</Link>
                            <Link href="/gallery" className="px-10 py-4 border border-zinc-800 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl w-full md:w-auto">Keep Shopping</Link>
                        </div>
                    </motion.div>
                )
        }
    }

    return (
        <main className="min-h-screen bg-black text-white font-sans selection:bg-primary selection:text-black">
            <Navbar />

            <div className="pt-32 pb-20 px-4 md:px-10 max-w-6xl mx-auto">
                {step < 7 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        {/* Stepper info */}
                        <div className={`lg:col-span-${step > 2 ? '2' : '3 max-w-4xl mx-auto w-full'}`}>
                            <div className="flex items-center gap-4 mb-10 overflow-x-auto pb-4 no-scrollbar justify-center">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className={`flex items-center gap-2 flex-shrink-0 ${step === i ? 'text-primary' : 'text-zinc-700'}`}>
                                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-black ${step === i ? 'border-primary bg-primary/10' : 'border-zinc-800'}`}>{i}</div>
                                        {step === i && <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                                            {i === 1 ? 'Design' : i === 2 ? 'Details' : i === 3 ? 'Fabric' : i === 4 ? 'Measures' : i === 5 ? 'Schedule' : 'Finish'}
                                        </span>}
                                        {i < 6 && <div className="w-4 h-[2px] bg-zinc-800 ml-2"></div>}
                                    </div>
                                ))}
                            </div>

                            <div className="bg-zinc-900/40 backdrop-blur-3xl p-10 rounded-[3rem] border border-zinc-800/50 shadow-large relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                                {renderStep()}
                            </div>
                        </div>

                        {/* Summary side bar - only visible after details are entered */}
                        <AnimatePresence>
                            {step > 2 && (
                                <motion.aside
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6 lg:block"
                                >
                                    <motion.div className="bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl sticky top-32">
                                        {formData.productId ? (
                                            <div className="space-y-6 mb-6">
                                                <div className="flex gap-4">
                                                    {/* Side Thumbnails */}
                                                    {getSelectedProduct().images?.length > 1 && (
                                                        <div className="flex flex-col gap-3 w-16 flex-shrink-0 max-h-[400px] overflow-y-auto no-scrollbar">
                                                            {getSelectedProduct().images.map((img, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    onClick={() => setActiveImageIdx(idx)}
                                                                    className={`w-full aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all ${activeImageIdx === idx ? 'border-primary ring-2 ring-primary/20' : 'border-zinc-800 opacity-40 hover:opacity-100'}`}
                                                                >
                                                                    <img src={img} className="w-full h-full object-cover" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Main Preview */}
                                                    <div className="flex-1 relative aspect-[3/4] rounded-[2.5rem] overflow-hidden border border-white/10 group shadow-2xl">
                                                        <AnimatePresence mode="wait">
                                                            <motion.img
                                                                key={activeImageIdx}
                                                                initial={{ opacity: 0, scale: 1.1 }}
                                                                animate={{ opacity: 1, scale: 1 }}
                                                                exit={{ opacity: 0, scale: 0.9 }}
                                                                src={getSelectedProduct().images?.[activeImageIdx] || formData.productImage}
                                                                className="w-full h-full object-cover"
                                                                transition={{ duration: 0.5 }}
                                                            />
                                                        </AnimatePresence>

                                                        {/* Floating Stats */}
                                                        <div className="absolute top-4 right-4 flex flex-col gap-2">
                                                            <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-white">Elite Style</span>
                                                            </div>
                                                        </div>

                                                        {/* Navigation Arrows */}
                                                        {getSelectedProduct().images?.length > 1 && (
                                                            <>
                                                                <button
                                                                    onClick={() => setActiveImageIdx(prev => (prev > 0 ? prev - 1 : getSelectedProduct().images.length - 1))}
                                                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur-lg rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-black"
                                                                >
                                                                    ←
                                                                </button>
                                                                <button
                                                                    onClick={() => setActiveImageIdx(prev => (prev < getSelectedProduct().images.length - 1 ? prev + 1 : 0))}
                                                                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur-lg rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-black"
                                                                >
                                                                    →
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="p-5 bg-gradient-to-br from-white/10 to-transparent rounded-3xl border border-white/10 backdrop-blur-md">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <p className="text-[10px] uppercase font-black text-primary tracking-widest leading-none">Selected Ensemble</p>
                                                        <span className="text-[10px] text-zinc-500 font-bold">#STITCH-{Math.floor(Math.random() * 9000) + 1000}</span>
                                                    </div>
                                                    <p className="font-serif font-bold text-lg text-white leading-tight">{formData.productName}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mb-6 p-4 bg-primary/5 border border-primary/10 rounded-2xl text-center">
                                                <p className="text-[10px] uppercase font-black text-primary">No Design Selected</p>
                                            </div>
                                        )}
                                        <div className="space-y-5 text-[11px] font-bold uppercase tracking-widest">
                                            <div className="flex justify-between items-center text-gray-500 border-b border-zinc-800 pb-4">
                                                <span>Stitching Service</span>
                                                <span className="text-white">₨ {formData.stitchingPrice.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-gray-500 border-b border-zinc-800 pb-4">
                                                <span>Fabric Addition</span>
                                                <span className={formData.fabricPrice > 0 ? "text-primary" : "text-white"}>
                                                    {formData.fabricPrice > 0 ? `₨ ${formData.fabricPrice.toLocaleString()}` : 'Own Fabric'}
                                                </span>
                                            </div>
                                            {settings?.delivery_charges_active && (
                                                <div className="flex justify-between items-center text-gray-500 border-b border-zinc-800 pb-4">
                                                    <span>Doorstep Delivery</span>
                                                    <span className="text-white">₨ {parseInt(settings.delivery_charges).toLocaleString()}</span>
                                                </div>
                                            )}
                                            {formData.paymentMethod === 'COD' && (
                                                <div className="flex justify-between items-center text-gray-500 border-b border-zinc-800 pb-4">
                                                    <span>Advance Amount</span>
                                                    <span className="text-white">₨ {parseInt(settings?.cod_advance_amount || 0).toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="pt-4 mt-4">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-gray-400">
                                                        {formData.paymentMethod === 'COD' ? 'Total to Pay Now' : 'Total Valuation'}
                                                    </span>
                                                    <span className="text-3xl font-black text-primary italic leading-none">
                                                        ₨ {(formData.paymentMethod === 'COD'
                                                            ? (parseInt(settings?.delivery_charges || 0) + parseInt(settings?.cod_advance_amount || 0))
                                                            : calculateTotal()
                                                        ).toLocaleString()}
                                                    </span>
                                                </div>
                                                {formData.paymentMethod === 'COD' && (
                                                    <p className="text-[9px] text-zinc-500 mt-2 text-right">
                                                        Baqi ₨ {(calculateTotal() - (parseInt(settings?.delivery_charges || 0) + parseInt(settings?.cod_advance_amount || 0))).toLocaleString()} suite milne par ada karain.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>

                                    <div className="p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800/50 text-[10px] text-gray-500 italic text-center leading-relaxed">
                                        Our master tailors ensure 100% fitting precision. Each order undergoes a 3-step quality check before dispatch.
                                    </div>
                                </motion.aside>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {step === 7 && renderStep()}
            </div>
        </main>
    )
}

export default function Order() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        }>
            <OrderContent />
        </Suspense>
    )
}

