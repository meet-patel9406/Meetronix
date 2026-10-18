import Home from '../views/Home';

export const metadata = {
    title: 'Trevonka — Luxury Digital Production & Creative Engineering Agency',
    description: 'Trevonka crafts bespoke web experiences, luxury interfaces, and high-performance digital products for ambitious brands worldwide. Pick a plan and kickoff within 24 hours.',
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: 'Trevonka — Luxury Digital Production & Creative Engineering Agency',
        description: 'Pick a plan, submit a job request, and kickoff your bespoke web project within 24 hours.',
        url: 'https://meetronix.vercel.app',
    },
};

export default function HomePage() {
    return <Home />;
}
