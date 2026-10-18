'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import heroBg from '../../assets/Images/hero-bg.webp';
import heroTxt from '../../assets/Images/HeroTxt.webp';
import meetImg from '../../assets/Images/meet-patel.webp';
import krishImg from '../../assets/Images/krish-patel.webp';
import { preloadLiquidTexture } from '../LiquidHover';

const CRITICAL_ASSETS = [heroBg, heroTxt, meetImg, krishImg];

const Preloader = ({ onComplete }) => {
    const [progress, setProgress] = useState(0);
    const [phase, setPhase] = useState('loading'); // 'loading', 'burst', 'revealing'

    useEffect(() => {
        if (window.lenis) window.lenis.stop();

        let isCancelled = false;
        let loadedCount = 0;
        const totalItems = CRITICAL_ASSETS.length + 1; // +1 for fonts
        let allAssetsLoaded = false;

        const checkCompletion = () => {
            if (isCancelled) return;
            loadedCount += 1;
            if (loadedCount >= totalItems) {
                allAssetsLoaded = true;
            }
        };

        // 1. Preload Three.js texture for LiquidHover
        if (typeof window !== 'undefined' && heroBg) {
            preloadLiquidTexture(heroBg);
        }

        // 2. Preload and GPU-decode critical images
        CRITICAL_ASSETS.forEach((src) => {
            if (!src) {
                checkCompletion();
                return;
            }
            const url = typeof src === 'string' ? src : (src.src || src);
            const img = new Image();
            img.src = url;

            const onDone = () => {
                if (img.decode) {
                    img.decode().then(checkCompletion).catch(checkCompletion);
                } else {
                    checkCompletion();
                }
            };

            if (img.complete) {
                onDone();
            } else {
                img.onload = onDone;
                img.onerror = checkCompletion;
            }
        });

        // 3. Preload web fonts
        if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
            document.fonts.ready.then(checkCompletion).catch(checkCompletion);
        } else {
            checkCompletion();
        }

        // 4. Safety fallback timeout
        const safetyTimer = setTimeout(() => {
            allAssetsLoaded = true;
        }, 7000);

        // 5. Coordinated animation loop
        let start = null;
        let currentProgress = 0;
        let animationFrameId = null;
        const minDuration = 2200; // Smooth visual duration

        const animate = (timestamp) => {
            if (isCancelled) return;
            if (!start) start = timestamp;
            const elapsed = timestamp - start;
            const timeRatio = Math.min(elapsed / minDuration, 1);
            const assetRatio = Math.min(loadedCount / totalItems, 1);

            let targetProgress = 0;

            if (allAssetsLoaded && timeRatio >= 1) {
                targetProgress = 100;
            } else {
                // Cap progress at 90% until all assets are truly loaded and minimum time elapsed
                targetProgress = Math.min(90, Math.floor(Math.max(timeRatio, assetRatio) * 90));
            }

            // Smooth increment
            if (currentProgress < targetProgress) {
                const step = targetProgress === 100 ? 2 : 1;
                currentProgress = Math.min(targetProgress, currentProgress + step);
                setProgress(currentProgress);
            }

            if (currentProgress >= 100 && allAssetsLoaded && timeRatio >= 1) {
                setPhase('burst');
                setTimeout(() => {
                    if (isCancelled) return;
                    setPhase('revealing');
                    setTimeout(() => {
                        if (isCancelled) return;
                        if (window.lenis) window.lenis.start();
                        onComplete();
                    }, 1400); // Time for the doors to open
                }, 2400); // Time for the brand text to sit and shine
            } else {
                animationFrameId = requestAnimationFrame(animate);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => {
            isCancelled = true;
            clearTimeout(safetyTimer);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            if (window.lenis) window.lenis.start();
        };
    }, [onComplete]);

    const brandName = "TREVONKA".split("");

    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none pointer-events-auto overflow-hidden bg-transparent">
            
            {/* Split Screen Background Doors (Top & Bottom) */}
            <motion.div 
                animate={{ y: phase === 'revealing' ? '-100%' : '0%' }}
                transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
                className="absolute top-0 left-0 right-0 h-1/2 bg-[#050505] -z-20"
            />
            <motion.div 
                animate={{ y: phase === 'revealing' ? '100%' : '0%' }}
                transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
                className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#050505] -z-20"
            />

            <div className="relative flex items-center justify-center w-full h-full z-10">
                
                {/* Phase 1: The Eclipse / Ring Loader */}
                <AnimatePresence>
                    {phase === 'loading' && (
                        <motion.div 
                            key="loader-ring"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.2, filter: "blur(10px)" }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                            className="absolute flex items-center justify-center"
                        >
                            {/* Glowing SVG Ring */}
                            <svg className="absolute w-[220px] h-[220px] md:w-[320px] md:h-[320px] -rotate-90" viewBox="0 0 100 100">
                                {/* Faint Track */}
                                <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                                {/* Progress Indicator */}
                                <motion.circle 
                                    cx="50" cy="50" r="48" fill="none" stroke="url(#glowGradient)" strokeWidth="0.8"
                                    strokeDasharray="301.59"
                                    strokeDashoffset={301.59 - (progress / 100) * 301.59}
                                    strokeLinecap="round"
                                    style={{ dropShadow: '0px 0px 8px rgba(255,255,255,0.5)' }}
                                />
                                <defs>
                                    <linearGradient id="glowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.2" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            
                            {/* Inner Counter */}
                            <div className="text-white text-[28px] md:text-[42px] font-light tracking-[0.1em] font-['Outfit']">
                                {progress.toString().padStart(3, '0')}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Phase 2 & 3: The Cinematic Brand Reveal & Exit */}
                <AnimatePresence>
                    {(phase === 'burst' || phase === 'revealing') && (
                        <motion.div 
                            key="brand-reveal"
                            initial={{ opacity: 0 }}
                            animate={{ 
                                opacity: phase === 'revealing' ? 0 : 1, 
                                scale: phase === 'revealing' ? 1.1 : 1,
                                filter: phase === 'revealing' ? "blur(12px)" : "blur(0px)",
                            }}
                            transition={{ duration: phase === 'revealing' ? 1 : 0.8, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute flex flex-col items-center justify-center gap-6 md:gap-8"
                        >
                            {/* Staggered Letter Reveal with Shiny Sweep */}
                            <motion.div 
                                animate={{ 
                                    letterSpacing: phase === 'revealing' ? "0.6em" : "0.15em",
                                    backgroundPosition: ["200% center", "-200% center"]
                                }}
                                transition={{ 
                                    letterSpacing: { duration: phase === 'revealing' ? 1.2 : 1, ease: [0.16, 1, 0.3, 1] },
                                    backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" }
                                }}
                                className="flex items-center ml-[0.15em] bg-clip-text text-transparent"
                                style={{
                                    backgroundImage: "linear-gradient(110deg, rgba(255,255,255,0.5) 30%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.5) 70%)",
                                    backgroundSize: "200% auto"
                                }}
                            >
                                {brandName.map((letter, i) => (
                                    <motion.span
                                        key={i}
                                        initial={{ y: 30, opacity: 0, filter: "blur(10px)" }}
                                        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                                        transition={{ duration: 0.8, delay: i * 0.08, ease: [0.76, 0, 0.24, 1] }}
                                        className="text-[8vw] md:text-[6vw] font-['Outfit'] font-light uppercase leading-none drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                                    >
                                        {letter}
                                    </motion.span>
                                ))}
                            </motion.div>
                            
                            {/* Subtitle */}
                            <motion.div 
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
                                className="text-white/40 text-[10px] md:text-[12px] font-medium tracking-[0.4em] md:tracking-[0.6em] uppercase"
                            >
                                Creative Engineering
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
                
            </div>
        </div>
    );
};

export default Preloader;
