'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

export default function Measurements({ userId }) {
    const [measurements, setMeasurements] = useState({
        fittingType: 'Regular',
        neck: '',
        chest: '',
        waist: '',
        hips: '',
        shoulders: '',
        sleeves: '',
        length: '',
        trouserLength: '',
        inseam: '',
        cuff: '',
        notes: ''
    })
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')

    const handleChange = (e) => {
        setMeasurements({ ...measurements, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        setMessage('Measurements saved successfully!')
        setLoading(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900 p-8 rounded-xl border border-zinc-800"
        >
            <h3 className="text-2xl font-bold mb-6 text-white">Your Measurements</h3>

            {message && (
                <div className="bg-green-900/50 text-green-200 p-3 rounded mb-4">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Fitting Preference</label>
                    <div className="flex gap-4">
                        {['Slim', 'Regular', 'Loose'].map((type) => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => setMeasurements({ ...measurements, fittingType: type })}
                                className={`flex-1 py-2 px-4 rounded-lg border transition-colors ${measurements.fittingType === type
                                    ? 'bg-primary text-black border-primary'
                                    : 'bg-transparent text-gray-400 border-zinc-700 hover:border-gray-500'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {['Neck', 'Chest', 'Waist', 'Hips', 'Shoulders', 'Sleeves', 'Length', 'Trouser Length', 'Inseam', 'Cuff'].map((field) => {
                        const key = field.toLowerCase().replace(' ', '')
                        // Simple mapping for demonstration; in real app ensure keys match state
                        const stateKey = key === 'trouserlength' ? 'trouserLength' : key;

                        return (
                            <div key={field}>
                                <label className="block text-sm font-medium text-gray-400 mb-2">{field} (in)</label>
                                <input
                                    type="text"
                                    name={stateKey}
                                    value={measurements[stateKey] || ''} // Handle potentially undefined keys gracefully
                                    onChange={handleChange}
                                    className="w-full bg-black border border-zinc-700 rounded-xl p-5 text-white focus:border-primary focus:outline-none text-center font-bold text-lg"
                                />
                            </div>
                        )
                    })}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Additional Notes</label>
                    <textarea
                        name="notes"
                        value={measurements.notes}
                        onChange={handleChange}
                        rows="3"
                        className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                    ></textarea>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-zinc-800 text-white font-bold py-3 rounded-lg hover:bg-zinc-700 transition-colors border border-zinc-700 hover:border-primary"
                >
                    {loading ? 'Saving...' : 'Save Measurements'}
                </button>
            </form>
        </motion.div>
    )
}

