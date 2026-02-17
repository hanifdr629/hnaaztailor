'use client'

import Navbar from '../../components/Navbar'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { motion } from 'framer-motion'
import { auth, googleProvider } from '../../lib/firebase'
import { signInWithPopup, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'

export default function Signup() {
    const router = useRouter()
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            // 1. Create user in Firebase
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password)
            const firebaseUser = userCredential.user

            // 2. Set Display Name in Firebase
            await updateProfile(firebaseUser, { displayName: formData.name })

            // 3. Sync with PHP Backend
            const backendRes = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/auth.php?action=firebase_sync`,
                {
                    email: firebaseUser.email,
                    name: formData.name,
                    phone: formData.phone,
                    id: firebaseUser.uid
                },
                { withCredentials: true }
            )

            if (backendRes.data.user) {
                // 4. Store user info and redirect
                localStorage.setItem('user', JSON.stringify(backendRes.data.user))
                router.push('/dashboard')
            } else {
                throw new Error(backendRes.data.error || 'Backend synchronization failed')
            }
        } catch (err) {
            console.error("Signup Error:", err)
            const errorMsg = err.response?.data?.error || err.message || 'Registration failed'
            setError(errorMsg)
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

            // Save user to local storage and redirect
            localStorage.setItem('user', JSON.stringify(backendRes.data.user))
            router.push('/dashboard')
        } catch (error) {
            console.error("Google Login Error:", error)
            const errorMsg = error.response?.data?.error || error.message || 'Google Signup Failed'
            setError("Google Signup Failed: " + errorMsg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen bg-black text-white flex flex-col">
            <Navbar />

            <div className="flex-grow flex items-center justify-center px-4 pt-20">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-zinc-900 p-8 rounded-xl border border-zinc-800"
                >
                    <h1 className="text-3xl font-serif font-bold text-center mb-8">Create Account</h1>

                    {error && <div className="bg-red-900/50 text-red-200 p-3 rounded mb-4 text-sm text-center">{error}</div>}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Email Address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Phone</label>
                            <input
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
                            <input
                                type="password"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-black font-bold py-3 rounded-lg hover:bg-yellow-500 transition-colors"
                        >
                            {loading ? 'Creating Account...' : 'Sign Up'}
                        </button>

                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-zinc-700"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-500 text-sm">Or continue with</span>
                            <div className="flex-grow border-t border-zinc-700"></div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            className="w-full flex items-center justify-center gap-3 bg-white text-black font-medium py-3 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Sign up with Google
                        </button>
                    </form>

                    <p className="mt-6 text-center text-gray-400 text-sm">
                        Already have an account? <Link href="/login" className="text-primary hover:underline">Login</Link>
                    </p>
                </motion.div>
            </div>
        </main>
    )
}

