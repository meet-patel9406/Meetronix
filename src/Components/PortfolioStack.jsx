'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { projectsData } from '../data/projectsData';

const portfolioItems = projectsData.map((project, i) => ({
    ...project,
    id: i + 1,
    title: project.title,
    description: project.description,
    image: project.image,
}));

const CardContent = ({ item }) => (
    <div className="w-full flex flex-col md:flex-row bg-[#ffffff] gap-4 md:gap-16 p-4 sm:p-6 md:p-0 rounded-[22px] md:rounded-none border border-black/[0.08] md:border-none shadow-[0_-8px_30px_rgba(0,0,0,0.08),0_2px_8px_rgba(0,0,0,0.04)] md:shadow-none pb-5 sm:pb-6 md:pb-[100px] relative overflow-hidden">
        {/* Subtle glass reflection highlight on the top edge (mobile only) */}
        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-black/10 to-transparent pointer-events-none md:hidden" />

        {/* Left Side: Details */}
        <div className="w-full md:w-[30%] flex flex-col text-black text-[13px] md:text-[14px] font-medium tracking-tight">
            <div className="flex items-center justify-between md:block pt-1 md:pt-2 mb-2 md:mb-20">
                <span className="text-black/60 font-mono text-[12px] md:text-[14px]">[{item.id.toString().padStart(2, '0')}]</span>
                {item.badge && (
                    <span className="md:hidden text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-black/[0.04] border border-black/[0.06] text-black/75">
                        {item.badge}
                    </span>
                )}
            </div>

            <div className="flex flex-col gap-1 md:gap-4 my-1 md:my-0">
                <h3 className="font-semibold text-[22px] sm:text-[26px] md:text-[42px] tracking-[-0.03em] leading-[1.1] text-black">
                    {item.title}
                </h3>
                <p className="text-[#666666] font-normal text-[13px] sm:text-[14px] md:text-[15px] leading-relaxed md:pr-4 line-clamp-2 md:line-clamp-none">
                    {item.description}
                </p>
            </div>
        </div>

        {/* Right Side: Image */}
        <div className="w-full md:w-[70%] mt-2 md:mt-0">
            <div className="relative w-full aspect-[16/10] rounded-[14px] md:rounded-[24px] overflow-hidden border border-black/5 shadow-sm bg-[#f5f5f5]">
                <div
                    className="absolute inset-0 bg-cover bg-center blur-2xl opacity-55 scale-110"
                    style={{ backgroundImage: `url(${item.image?.src || item.image})` }}
                />
                <div className="absolute inset-0 bg-white/10 mix-blend-overlay" />
                <div className="absolute inset-0 flex items-center justify-center z-10 p-4 sm:p-6 md:p-12">
                    <img
                        src={item.image?.src || item.image}
                        alt={item.title}
                        className="w-auto h-auto max-w-full max-h-full rounded-[10px] md:rounded-[12px] shadow-xl md:shadow-2xl object-contain"
                    />
                </div>
            </div>
        </div>
    </div>
);

const PortfolioStack = () => {
    const router = useRouter();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkSize = () => setIsMobile(window.innerWidth < 768);
        checkSize();
        window.addEventListener('resize', checkSize);
        return () => window.removeEventListener('resize', checkSize);
    }, []);

    // One ref per card — used so each card can watch the NEXT card enter the viewport
    const r0 = useRef(null);
    const r1 = useRef(null);
    const r2 = useRef(null);
    const r3 = useRef(null);
    const r4 = useRef(null);
    const r5 = useRef(null);
    const r6 = useRef(null);
    const r7 = useRef(null);
    const r8 = useRef(null);
    const r9 = useRef(null);
    const cardRefs = [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9];

    // Card configurations:
    // On desktop: cards 1-(N-1) sticky with increasing top offset, shrinking as next card scrolls in
    // On mobile: cards 1-(N-1) sticky with clean 72px + (i * 8px) offset, 100% solid opaque card deck stack
    // Last Card: relative on both, staying full size and transitioning naturally to the next section
    const configs = portfolioItems.map((_, i) => ({
        stickyTopDesktop: i === portfolioItems.length - 1 ? null : 150 + i * 40,
        stickyTopMobile: i === portfolioItems.length - 1 ? null : 72 + i * 8,
        finalScaleDesktop: 1 - ((portfolioItems.length - 1 - i) * 0.05),
        finalScaleMobile: 0.96,
        zIndex: i + 1,
    }));

    return (
        <section className="relative z-20 w-full bg-white">
            <div className="max-w-[1400px] mx-auto px-4 md:px-8">

                {/* Header */}
                <div className="w-full flex justify-between items-center text-[12px] md:text-[13px] font-normal border-t border-black/10 pt-4 pb-6 md:pb-10 text-black">
                    <span className="flex items-center gap-2">
                        <span className="text-[16px] mb-0.5">•</span>
                        <span>(02)</span>
                    </span>
                    <span>(Portfolio)</span>
                    <span>© 2025</span>
                </div>

                <div className="w-full">
                    {/* Cards Container */}
                    <div className="w-full mx-auto pb-16 md:pb-[20vh]">
                        {portfolioItems.map((item, index) => (
                            <Card
                                key={item.id}
                                item={item}
                                selfRef={cardRefs[index]}
                                nextRef={index < portfolioItems.length - 1 ? cardRefs[index + 1] : null}
                                config={configs[index]}
                                onClick={() => router.push('/portfolio')}
                                isMobile={isMobile}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

const Card = ({ item, selfRef, nextRef, config, onClick, isMobile }) => {
    const isSticky = isMobile
        ? config.stickyTopMobile != null
        : config.stickyTopDesktop != null;

    const stickyTop = isMobile
        ? `${config.stickyTopMobile}px`
        : `${config.stickyTopDesktop}px`;

    // Dynamic scroll offset:
    // On mobile: triggers when the next card enters bottom (92%) until it reaches its sticky line
    // On desktop: triggers from 95% until 250px
    const { scrollYProgress } = useScroll({
        target: nextRef,
        offset: isMobile
            ? ['start 92%', `start ${(config.stickyTopMobile || 72) + 40}px`]
            : ['start 95%', 'start 250px'],
    });

    const scale = useTransform(
        scrollYProgress,
        [0, 1],
        [1, isMobile ? config.finalScaleMobile : config.finalScaleDesktop]
    );

    const y = useTransform(
        scrollYProgress,
        [0, 1],
        ['0px', isMobile ? '-10px' : '-100px']
    );

    return (
        <div
            ref={selfRef}
            onClick={onClick}
            className="cursor-pointer group mb-5 md:mb-0"
            style={{
                position: isSticky ? 'sticky' : 'relative',
                top: isSticky ? stickyTop : undefined,
                zIndex: config.zIndex,
            }}
        >
            <motion.div
                style={{
                    scale: nextRef ? scale : 1,
                    y: nextRef ? y : '0px',
                    transformOrigin: 'top center',
                }}
            >
                <CardContent item={item} />
            </motion.div>
        </div>
    );
};

export default PortfolioStack;