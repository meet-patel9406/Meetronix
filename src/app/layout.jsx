import './globals.css';
import ClientLayout from '../Components/ClientLayout';

export const metadata = {
    metadataBase: new URL('https://meetronix.vercel.app'),
    title: {
        default: 'Trevonka — Luxury Digital Production & Engineering',
        template: '%s | Trevonka',
    },
    description: 'Meet Patel & Trevonka craft bespoke web applications, immersive 3D/WebGL experiences, and luxury digital products for high-growth global brands. Building digital experiences with surgical precision.',
    applicationName: 'Trevonka',
    authors: [{ name: 'Meet Patel', url: 'https://meetronix.vercel.app' }],
    generator: 'Next.js',
    keywords: [
        'Trevonka',
        'Meet Patel',
        'Luxury Web Development',
        'Creative Digital Agency',
        'Full Stack Engineer',
        'High Performance Web',
        'WebGL 3D Interactive',
        'Next.js 15 Agency',
        'Tailwind CSS',
        'Framer Motion',
        'Bespoke Web Design',
        'Ahmedabad India Developer'
    ],
    creator: 'Meet Patel',
    publisher: 'Trevonka',
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: 'Trevonka — Luxury Digital Production & Engineering',
        description: 'Bespoke web applications, luxury interfaces, and high-performance digital products for ambitious brands worldwide.',
        url: 'https://meetronix.vercel.app',
        siteName: 'Trevonka',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'Trevonka — Luxury Digital Production & Engineering',
            },
        ],
        locale: 'en_US',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Trevonka — Luxury Digital Production & Engineering',
        description: 'Bespoke web applications, luxury interfaces, and high-performance digital products for ambitious brands worldwide.',
        creator: '@YourloveMeet',
        images: ['/og-image.png'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: [
            { url: '/favicon.png' },
            { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
        ],
        apple: [
            { url: '/favicon.png', sizes: '180x180', type: 'image/png' },
        ],
    },
    manifest: '/manifest.json',
    verification: {
        google: 'kwSkiHlkoxTmBPurTDHJckO4Qmt6ClMLKSR804scw1A',
    },
};

export const viewport = {
    themeColor: '#0d0d0d',
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
};

const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'Organization',
            '@id': 'https://meetronix.vercel.app/#organization',
            name: 'Trevonka',
            url: 'https://meetronix.vercel.app',
            logo: {
                '@type': 'ImageObject',
                url: 'https://meetronix.vercel.app/favicon.png',
            },
            sameAs: [
                'https://github.com/YourloveMeet',
                'https://www.linkedin.com/in/meet-patel-309939337',
            ],
            founder: {
                '@type': 'Person',
                name: 'Meet Patel',
                jobTitle: 'Founder & Full Stack Engineer',
            },
            contactPoint: {
                '@type': 'ContactPoint',
                telephone: '+91 8780971548',
                contactType: 'customer service',
                email: 'trevonkastudios@gmail.com',
                availableLanguage: ['English', 'Hindi', 'Gujarati'],
            },
        },
        {
            '@type': 'WebSite',
            '@id': 'https://meetronix.vercel.app/#website',
            url: 'https://meetronix.vercel.app',
            name: 'Trevonka',
            publisher: {
                '@id': 'https://meetronix.vercel.app/#organization',
            },
        },
        {
            '@type': 'Person',
            '@id': 'https://meetronix.vercel.app/#person',
            name: 'Meet Patel',
            jobTitle: 'Full Stack Engineer & Designer',
            url: 'https://meetronix.vercel.app',
            worksFor: {
                '@id': 'https://meetronix.vercel.app/#organization',
            },
            sameAs: [
                'https://github.com/YourloveMeet',
                'https://www.linkedin.com/in/meet-patel-309939337',
            ],
        },
    ],
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Outfit:wght@100..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=DM+Sans:ital,wght@0,100..900;1,100..900&display=swap"
                    rel="stylesheet"
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </head>
            <body className="bg-[#FAF7F2] text-[#2C2420]">
                <ClientLayout>{children}</ClientLayout>
            </body>
        </html>
    );
}
