import styles from './FAQ.module.css';

const faqs = [
    {
        question: 'Do I need design experience to use this?',
        answer: 'Not at all! Our platform is designed for everyone, from beginners to professionals. The AI-powered suggestions and templates make it easy to create beautiful posters without any design background.',
    },
    {
        question: 'What file formats can I export?',
        answer: 'You can export your posters in PNG, JPG, PDF, and SVG formats. All exports are available in high resolution (up to 300 DPI) for professional printing.',
    },
    {
        question: 'Can I use my own images and fonts?',
        answer: 'Absolutely! Upload your own images, logos, and custom fonts. You can also save your brand assets for quick access across all your projects.',
    },
    {
        question: 'Is there a free trial?',
        answer: 'Yes! We offer a 14-day free trial with full access to all features. No credit card required to start.',
    },
    {
        question: 'How does team collaboration work?',
        answer: 'Teams can work together in real-time on the same poster. Share projects, leave comments, and maintain version history. Perfect for marketing teams and agencies.',
    },
];

export default function FAQ() {
    return (
        <section className={styles.section} id="faq">
            <div className={styles.container}>
                <h2 className={styles.title}>FAQ</h2>

                <div className={styles.faqList}>
                    {faqs.map((faq, index) => (
                        <div key={index} className={styles.faqItem}>
                            <h3 className={styles.question}>{faq.question}</h3>
                            <p className={styles.answer}>{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
