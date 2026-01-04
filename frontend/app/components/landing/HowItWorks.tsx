import styles from './HowItWorks.module.css';

const steps = [
    {
        number: '01',
        title: 'Pick a theme',
        description: 'Choose from hundreds of professionally designed templates or start from scratch with a blank canvas.',
    },
    {
        number: '02',
        title: 'Customize your design',
        description: 'Add your text, images, and branding. Adjust colors, fonts, and layouts with our intuitive drag-and-drop editor.',
    },
    {
        number: '03',
        title: 'Download & share',
        description: 'Export your poster in high resolution for print or web. Share directly to social media or with your team.',
    },
];

export default function HowItWorks() {
    return (
        <section className={styles.section} id="how-it-works">
            <div className={styles.container}>
                <div className={styles.badge}>3 Simple Steps</div>
                <h2 className={styles.title}>How it works</h2>

                <div className={styles.steps}>
                    {steps.map((step, index) => (
                        <div key={index} className={styles.step}>
                            <div className={styles.stepNumber}>{step.number}</div>
                            <h3 className={styles.stepTitle}>{step.title}</h3>
                            <p className={styles.stepDescription}>{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
