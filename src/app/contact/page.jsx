import Contact from '../../views/Contact';

export const metadata = {
    title: 'Contact & Inquiries — Start Your Project with Trevonka',
    description: 'Submit your job request, discuss your bespoke requirements, and kickoff your next luxury digital project within 24 hours.',
    alternates: {
        canonical: '/contact',
    },
    openGraph: {
        title: 'Contact & Inquiries — Start Your Project with Trevonka',
        description: 'Kickoff your next bespoke luxury digital project with Trevonka within 24 hours.',
        url: 'https://meetronix.vercel.app/contact',
    },
};

export default function ContactPage() {
    return <Contact />;
}
