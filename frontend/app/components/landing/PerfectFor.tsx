import styles from './PerfectFor.module.css';

const audiences = [
    'Students & Faculties',
    'Small Businesses',
    'Event Organizers',
    'Influencers & Creators',
    'Teachers & Institutions',
    'Marketing & Branding Teams',
];

export default function PerfectFor() {
    return (
        <section className={styles.section}>
            <div className={styles.container}>
                <h2 className={styles.title}>Perfect For</h2>

                <div className={styles.audienceList}>
                    {audiences.map((audience, index) => (
                        <div key={index} className={styles.audienceItem}>
                            <span className={styles.number}>0{index + 1}</span>
                            <h3 className={styles.audienceName}>{audience}</h3>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
