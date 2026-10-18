'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import AboutHero from '../Components/AboutHero';
import AboutText from '../Components/AboutText';

const AboutProcess = dynamic(() => import('../Components/AboutProcess'));
const Testimonial = dynamic(() => import('../Components/Testimonial'));
const PhotoMarquee = dynamic(() => import('../Components/PhotoMarquee'));
const AboutLeadership = dynamic(() => import('../Components/AboutLeadership'));
const Archive = dynamic(() => import('../Components/Archive'));
const ClientGrid = dynamic(() => import('../Components/ClientGrid'));
const Stats = dynamic(() => import('../Components/Stats'));
const Articles = dynamic(() => import('../Components/Articles'));
const Footer = dynamic(() => import('../Components/Footer'));

const AboutPage = () => {
    return (
        <div className="bg-white min-h-screen">
            <AboutHero />
            <AboutText />
            <AboutProcess />
            <Testimonial />
            <PhotoMarquee />
            <AboutLeadership />
            <Archive />
            <ClientGrid />
            <Stats />
            <Articles />
            <Footer />
        </div>
    );
};

export default AboutPage;
