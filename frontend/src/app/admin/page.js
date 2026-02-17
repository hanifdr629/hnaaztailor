'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import axios from 'axios'
import { auth, googleProvider } from '../../lib/firebase'
import { signInWithPopup } from 'firebase/auth'

export default function AdminLogin() {
    const router = useRouter()
    const [formData, setFormData] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const ADMIN_EMAIL = 'm.muneeb45100607@gmail.com'

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth.php?action=login`, formData)
            const user = res.data.user

            if (user.role === 'admin' && user.email === ADMIN_EMAIL) {
                localStorage.setItem('admin_token', 'logged_in') // Using a simple flag for now
                localStorage.setItem('admin_user', JSON.stringify(user))
                router.push('/admin/dashboard')
            } else {
                setError('Access denied: Unauthorized email or restricted access.')
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please check your credentials.')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setError('')
        setLoading(true)
        try {
            const result = await signInWithPopup(auth, googleProvider)
            const user = result.user

            if (user.email !== ADMIN_EMAIL) {
                setError('Access denied: This account is not authorized for admin access.')
                setLoading(false)
                return
            }

            // Sync with backend
            const idToken = await user.getIdToken()
            const backendRes = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/auth.php?action=firebase_sync`,
                {
                    token: idToken,
                    email: user.email,
                    name: user.displayName,
                    id: user.uid
                },
                { withCredentials: true }
            )

            if (backendRes.data.user && backendRes.data.user.role === 'admin') {
                localStorage.setItem('admin_token', 'logged_in')
                localStorage.setItem('admin_user', JSON.stringify(backendRes.data.user))
                router.push('/admin/dashboard')
            } else {
                setError('Access denied: Failed to verify admin privileges.')
            }
        } catch (error) {
            console.error("Admin Google Login Error:", error)
            setError("Google Login Failed: " + (error.response?.data?.error || error.message))
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-zinc-900 p-8 rounded-xl border border-zinc-800 shadow-2xl"
            >
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-serif font-bold text-primary">H. Naaz</h1>
                    <p className="text-gray-500 mt-2">Admin Control Center</p>
                </div>

                {error && <div className="bg-red-900/30 text-red-200 p-3 rounded mb-4 text-center text-sm border border-red-800">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Email</label>
                        <input
                            type="email"
                            required
                            className="w-full bg-black border border-zinc-700 rounded p-3 text-white focus:border-primary focus:outline-none"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-black border border-zinc-700 rounded p-3 text-white focus:border-primary focus:outline-none"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-primary text-black font-bold rounded hover:bg-yellow-500 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Login to Dashboard'}
                    </button>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-zinc-800"></div>
                        <span className="flex-shrink-0 mx-4 text-gray-500 text-xs uppercase tracking-widest">Or Securely</span>
                        <div className="flex-grow border-t border-zinc-800"></div>
                    </div>

                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 bg-white text-black font-medium py-3 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Admin Google Login
                    </button>
                </form>

                <p className="mt-6 text-center text-xs text-gray-600">
                    Secure access only. Unauthorized attempts are logged.
                </p>
            </motion.div>
        </main>
    )
}

