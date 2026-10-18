'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import Hero from '../Components/Hero';
import About from '../Components/About';
import ClientMarquee from '../Components/ClientMarquee';

// Dynamic code-splitting for below-the-fold components (SSR preserved for SEO)
const PortfolioStack = dynamic(() => import('../Components/PortfolioStack'));
const PremiumServices = dynamic(() => import('../Components/PremiumServices'));
const Pricing = dynamic(() => import('../Components/Pricing'));
const Testimonial = dynamic(() => import('../Components/Testimonial'));
const Archive = dynamic(() => import('../Components/Archive'));
const CTA = dynamic(() => import('../Components/CTA'));
const Stats = dynamic(() => import('../Components/Stats'));
const Articles = dynamic(() => import('../Components/Articles'));
const FAQ = dynamic(() => import('../Components/FAQ'));
const Footer = dynamic(() => import('../Components/Footer'));

const Home = () => {
    return (
        <div className="bg-[#0d0d0d] min-h-screen text-white relative">
            <Hero />
            <About />
            <ClientMarquee />
            <PortfolioStack />
            <PremiumServices />
            <Pricing />
            <Testimonial />
            <Archive />
            <CTA />
            <Stats />
            <Articles />
            <FAQ />
            <Footer />
        </div>
    );
};

export default Home;
