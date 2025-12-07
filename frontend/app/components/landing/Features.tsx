import styles from './Features.module.css';

const features = [
    {
        title: 'AI-Powered Design',
        description: 'Let our AI suggest layouts, colors, and fonts that work perfectly together.',
    },
    {
        title: 'Drag & Drop Editor',
        description: 'Intuitive interface makes poster creation as simple as dragging elements.',
    },
    {
        title: 'Professional Templates',
        description: 'Start with expertly designed templates for any occasion or industry.',
    },
    {
        title: 'Brand Consistency',
        description: 'Save your brand colors, fonts, and logos for consistent designs.',
    },
    {
        title: 'High-Resolution Export',
        description: 'Download your posters in print-ready quality up to 300 DPI.',
    },
    {
        title: 'Team Collaboration',
        description: 'Work together with your team in real-time on poster projects.',
    },
];

export default function Features() {
    return (
        <section className={styles.features} id="features">
            <div className={styles.container}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Features That Make Poster Creation Effortless</h2>
                </div>

                <div className={styles.grid}>
                    {features.map((feature, index) => (
                        <div key={index} className={styles.card}>
                            <h3 className={styles.cardTitle}>{feature.title}</h3>
                            <p className={styles.cardDescription}>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
