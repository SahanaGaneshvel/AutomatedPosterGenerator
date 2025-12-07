import Image from 'next/image';
import Link from 'next/link';
import styles from './Hero.module.css';

export default function Hero() {
    return (
        <section className={styles.hero}>
            <div className={styles.container}>
                <h1 className={styles.title}>
                    Beautiful Posters,<br />
                    Effortlessly Crafted
                </h1>
                <p className={styles.subtitle}>
                    Create stunning AI-powered posters in seconds. No design skills needed.
                </p>
                <Link href="/signup" className={styles.ctaButton}>
                    Get Started Free
                </Link>

                <div className={styles.posterShowcase}>
                    <div className={styles.posterFrame}>
                        <Image
                            src="/hero-poster.png"
                            alt="Poster showcase"
                            width={800}
                            height={500}
                            className={styles.posterImage}
                            priority
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
