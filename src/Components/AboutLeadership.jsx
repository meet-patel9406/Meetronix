'use client';
import React from 'react';
import { motion } from 'framer-motion';
import meetImg from '../assets/Proffesional Pic Meet.png';

const AboutLeadership = () => {
    return (
        <section className="relative z-40 bg-white w-full px-5 sm:px-6 md:px-[5%] py-24 md:py-32 flex flex-col items-center justify-center border-t border-black/10">
            <div className="w-full flex flex-col gap-12 max-w-[1440px]">
                <div className="flex flex-col gap-2">
                    <h2 className="text-[20px] md:text-[28px] font-bold tracking-tight text-black">Meet Patel</h2>
                    <p className="text-[14px] md:text-[16px] text-[#666] font-medium max-w-[400px]">
                        Creative engineering and strategic growth behind Trevonka.
                    </p>
                </div>

                <div className="w-full max-w-[460px] mx-auto">
                    {/* Meet Patel */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="flex flex-col gap-5 group cursor-pointer"
                    >
                        <div className="w-full aspect-[4/5] bg-[#e5e5e5] rounded-[5px] overflow-hidden relative">
                            <img
                                src={meetImg?.src || meetImg}
                                alt="Meet Patel"
                                className="w-full h-full object-cover opacity-100 group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                            />
                        </div>
                        <div className="flex flex-col border-t border-black/20 pt-4">
                            <h3 className="text-[16px] md:text-[18px] font-bold tracking-tight text-black">Meet Patel</h3>
                            <a href="tel:+918780971548" className="text-[13px] md:text-[14px] text-[#444] hover:text-black font-mono mt-1 font-medium tracking-wide transition-colors">+91 8780971548</a>
                            <p className="text-[14px] text-[#666] tracking-tight font-medium mt-3 leading-relaxed">
                                Meet leads the engineering, design, and architectural vision at Trevonka. With a deep focus on scalable infrastructure and seamless digital integration, he ensures that every bespoke experience is built on a foundation of technical excellence and resilience.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutLeadership;
