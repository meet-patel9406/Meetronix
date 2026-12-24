'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import Navbar from './Navbar';
import ScrollToTop from './Common/ScrollToTop';
import CustomCursor from './Common/CustomCursor';
import Preloader from './Common/Preloader';

const SmoothScroll = ({ children }) => {
    useEffect(() => {
        const lenis = new Lenis({
            duration: 3,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            smoothTouch: false,
            touchMultiplier: 2,
        });

        window.lenis = lenis; // Expose globally for modals to pause scrolling

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
            delete window.lenis;
        };
    }, []);

    return children;
};

import { usePathname } from 'next/navigation';

export default function ClientLayout({ children }) {
    const pathname = usePathname();
    const isEngineering = pathname?.startsWith('/engineering');
    const isPrivateWork = pathname?.startsWith('/meetpatel-private-work');
    const isStandalone = isEngineering || isPrivateWork;
    const [loading, setLoading] = useState(!isStandalone);

    useEffect(() => {
        if (isStandalone) {
            setLoading(false);
        }
    }, [isStandalone]);

    if (isStandalone) {
        return (
            <div className="min-h-screen bg-[#0a0a0c] text-white">
                <main>{children}</main>
            </div>
        );
    }

    return (
        <SmoothScroll>
            <AnimatePresence>
                {loading && <Preloader onComplete={() => setLoading(false)} />}
            </AnimatePresence>
            <CustomCursor />
            <div className="min-h-screen bg-[#0d0d0d] text-white relative selection:bg-[#b9ff66] selection:text-black">
                
                {/* Global Cinematic Film Noise Overlay */}
                <div 
                    className="fixed inset-0 z-[100] opacity-[0.12] pointer-events-none mix-blend-overlay" 
                    style={{ 
                        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' 
                    }}>
                </div>

                <ScrollToTop />
                <Navbar />
                <main className="relative z-10">
                    {children}
                </main>

                {/* <Footer /> */}
            </div>
        </SmoothScroll>
    );
}
