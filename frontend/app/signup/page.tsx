'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signUpWithEmail, signInWithGoogle } from '../lib/firebaseClient';
import styles from './signup.module.css';

export default function SignupPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (!agreeToTerms) {
            setError('Please agree to the terms and conditions');
            return;
        }

        setLoading(true);
        try {
            await signUpWithEmail(formData.email, formData.password);
            router.push('/dashboard');
        } catch (err: any) {
            console.error('Firebase email signup error:', err);
            const message =
                err?.code === 'auth/email-already-in-use'
                    ? 'This email is already in use'
                    : 'Something went wrong creating your account. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
        setError(null);
        setLoading(true);
        try {
            await signInWithGoogle();
            router.push('/dashboard');
        } catch (err) {
            console.error('Firebase Google signup error:', err);
            setError('Google signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Left Panel - Visual Branding */}
            <div className={styles.leftPanel}>
                <div className={styles.brandingContent}>
                    <h1 className={styles.logo}>Bess</h1>
                    <div className={styles.visualContainer}>
                        <img
                            src="/poster-mockup.png"
                            alt="Poster designs"
                            className={styles.posterImage}
                        />
                    </div>
                </div>
            </div>

            {/* Right Panel - Signup Form */}
            <div className={styles.rightPanel}>
                <div className={styles.formContainer}>
                    <div className={styles.formHeader}>
                        <h2 className={styles.title}>Create Account</h2>
                        <p className={styles.subtitle}>please enter your details to sign up</p>
                    </div>

                    <button
                        className={styles.googleButton}
                        onClick={handleGoogleSignup}
                        type="button"
                        disabled={loading}
                    >
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4" />
                            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853" />
                            <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05" />
                            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335" />
                        </svg>
                        Sign up with Google
                    </button>

                    <div className={styles.divider}>
                        <span>OR</span>
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="name" className={styles.label}>Full Name</label>
                            <div className={styles.inputWrapper}>
                                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <circle cx="8" cy="4.667" r="2.667" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M2.667 13.333a5.333 5.333 0 0 1 10.666 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    className={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label htmlFor="email" className={styles.label}>Email</label>
                            <div className={styles.inputWrapper}>
                                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M2.667 2.667h10.666c.734 0 1.334.6 1.334 1.333v8c0 .733-.6 1.333-1.334 1.333H2.667c-.734 0-1.334-.6-1.334-1.333V4c0-.733.6-1.333 1.334-1.333Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M14.667 4 8 8.667 1.333 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="example@gmail.com"
                                    className={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label htmlFor="password" className={styles.label}>Password</label>
                            <div className={styles.inputWrapper}>
                                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <rect x="3.333" y="7.333" width="9.333" height="6" rx="1.333" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M5.333 7.333V5.333a2.667 2.667 0 1 1 5.334 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••••"
                                    className={styles.input}
                                    required
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className={styles.togglePassword}
                                >
                                    {showPassword ? (
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="M1.333 8s2.667-5.333 6.667-5.333S14.667 8 14.667 8s-2.667 5.333-6.667 5.333S1.333 8 1.333 8Z" stroke="currentColor" strokeWidth="1.5" />
                                            <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
                                        </svg>
                                    ) : (
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="m2 2 12 12M10.36 10.36A4 4 0 0 1 5.64 5.64m7.693 1.693A8 8 0 0 1 14.667 8M8 13.333c-4 0-6.667-5.333-6.667-5.333a11 11 0 0 1 2.334-2.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
                            <div className={styles.inputWrapper}>
                                <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <rect x="3.333" y="7.333" width="9.333" height="6" rx="1.333" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M5.333 7.333V5.333a2.667 2.667 0 1 1 5.334 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="••••••••••"
                                    className={styles.input}
                                    required
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className={styles.togglePassword}
                                >
                                    {showConfirmPassword ? (
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="M1.333 8s2.667-5.333 6.667-5.333S14.667 8 14.667 8s-2.667 5.333-6.667 5.333S1.333 8 1.333 8Z" stroke="currentColor" strokeWidth="1.5" />
                                            <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
                                        </svg>
                                    ) : (
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="m2 2 12 12M10.36 10.36A4 4 0 0 1 5.64 5.64m7.693 1.693A8 8 0 0 1 14.667 8M8 13.333c-4 0-6.667-5.333-6.667-5.333a11 11 0 0 1 2.334-2.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={agreeToTerms}
                                onChange={(e) => setAgreeToTerms(e.target.checked)}
                            />
                            <span>I agree to the <Link href="/terms">Terms & Conditions</Link></span>
                        </label>

                        <button type="submit" className={styles.submitButton} disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className={styles.switchAuth}>
                        Already have an account? <Link href="/login">Login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
