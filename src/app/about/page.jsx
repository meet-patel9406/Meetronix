import AboutPage from '../../views/AboutPage';

export const metadata = {
    title: 'About Trevonka — Our Vision, Craft & Engineering Philosophy',
    description: 'Discover Trevonka’s story, engineering principles, and creative direction. Founded by Meet Patel, we build bespoke digital systems for global luxury brands.',
    alternates: {
        canonical: '/about',
    },
    openGraph: {
        title: 'About Trevonka — Our Vision, Craft & Engineering Philosophy',
        description: 'Discover Trevonka’s story, engineering principles, and creative direction. Founded by Meet Patel.',
        url: 'https://meetronix.vercel.app/about',
    },
};

export default function About() {
    return <AboutPage />;
}
