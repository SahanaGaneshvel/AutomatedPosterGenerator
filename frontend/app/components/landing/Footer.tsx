import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.connectSection}>
                    <h2 className={styles.title}>Connect with us</h2>
                    <p className={styles.subtitle}>
                        Ready to create beautiful posters? Get started today or reach out to learn more.
                    </p>

                    <div className={styles.ctaButtons}>
                        <button className="button-primary">Get Started Free</button>
                        <button className="button-outline">Contact Sales</button>
                    </div>
                </div>

                <div className={styles.divider}></div>

                <div className={styles.bottomSection}>
                    <div className={styles.links}>
                        <a href="#privacy">Privacy Policy</a>
                        <a href="#terms">Terms of Service</a>
                        <a href="#contact">Contact</a>
                    </div>

                    <p className={styles.copyright}>
                        © 2024 Bess. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
