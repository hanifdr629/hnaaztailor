import './globals.css'
import { Inter, Playfair_Display } from 'next/font/google'
import SocialWidget from '../components/SocialWidget'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata = {
    title: 'H. Naaz Tailor | Premium Stitching Services',
    description: 'Custom tailoring and online stitching services.',
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${inter.variable} ${playfair.variable} font-sans`}>
                {children}
                <SocialWidget />
            </body>
        </html>
    )
}

