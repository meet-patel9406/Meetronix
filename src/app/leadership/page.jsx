import LeadershipPage from '../../views/LeadershipPage';

export const metadata = {
    title: 'Leadership & Visionaries — Meet & Krish Patel',
    description: 'Meet the visionaries behind Trevonka: Meet Patel (Founder & Full Stack Engineer) and Krish Patel (Co-Founder & Creative Director).',
    alternates: {
        canonical: '/leadership',
    },
    openGraph: {
        title: 'Leadership & Visionaries — Meet & Krish Patel | Trevonka',
        description: 'Meet the visionaries behind Trevonka: Meet Patel and Krish Patel.',
        url: 'https://meetronix.vercel.app/leadership',
    },
};

export default function Leadership() {
    return <LeadershipPage />;
}
