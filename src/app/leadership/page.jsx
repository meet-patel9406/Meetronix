import LeadershipPage from '../../views/LeadershipPage';

export const metadata = {
    title: 'Meet Patel',
    description: 'Meet Patel — Trevonka.',
    alternates: {
        canonical: '/leadership',
    },
    openGraph: {
        title: 'Meet Patel | Trevonka',
        description: 'Meet Patel — Trevonka.',
        url: 'https://meetronix.vercel.app/leadership',
    },
};

export default function Leadership() {
    return <LeadershipPage />;
}
