import styles from './Pricing.module.css';

const plans = [
    {
        name: 'Free Plan',
        features: [
            'Limited templates',
            'Basic editing tools',
            'Watermarked downloads',
            'Standard resolution',
        ],
    },
    {
        name: 'Pro Plan',
        features: [
            'Full template library access',
            'HD downloads (PNG + PDF)',
            'No watermark',
            'Advanced customization',
            'AI text & layout suggestions',
            'Priority support',
        ],
        cta: true,
    },
];

export default function Pricing() {
    return (
        <section className={styles.section} id="pricing">
            <div className={styles.container}>
                <div className={styles.plansGrid}>
                    {plans.map((plan, index) => (
                        <div key={index} className={`${styles.planCard} ${plan.cta ? styles.proPlan : ''}`}>
                            <h3 className={styles.planName}>{plan.name}</h3>
                            <ul className={styles.featureList}>
                                {plan.features.map((feature, featureIndex) => (
                                    <li key={featureIndex} className={styles.feature}>
                                        <span className={styles.checkmark}>✓</span>
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            {plan.cta && (
                                <button className={styles.upgradeButton}>Upgrade to Pro</button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
