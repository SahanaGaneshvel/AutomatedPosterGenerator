import Link from 'next/link';
import styles from './Header.module.css';

export default function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <span className={styles.logoText}>Bess</span>
                </div>

                <nav className={styles.nav}>
                    <Link href="#features">Features</Link>
                    <Link href="#how-it-works">How it Works</Link>
                    <Link href="#pricing">Pricing</Link>
                    <Link href="#faq">FAQ</Link>
                </nav>

                <div className={styles.authButtons}>
                    <Link href="/login" className={styles.loginButton}>Login</Link>
                    <Link href="/signup" className={styles.signupButton}>Sign Up</Link>
                </div>
            </div>
        </header>
    );
}
