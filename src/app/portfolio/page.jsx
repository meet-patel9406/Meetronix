import Portfolio from '../../views/Portfolio';

export const metadata = {
    title: 'Selected Works & Case Studies — Trevonka Portfolio',
    description: 'Explore our latest portfolio of high-performance websites, interactive 3D platforms, and digital systems built for modern luxury brands.',
    alternates: {
        canonical: '/portfolio',
    },
    openGraph: {
        title: 'Selected Works & Case Studies — Trevonka Portfolio',
        description: 'Explore our latest portfolio of high-performance websites and interactive digital systems.',
        url: 'https://meetronix.vercel.app/portfolio',
    },
};

export default function PortfolioPage() {
    return <Portfolio />;
}
