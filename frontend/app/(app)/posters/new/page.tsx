'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from './create.module.css';
import FileUpload from '@/app/components/posters/FileUpload';
import ColorPalettePicker from '@/app/components/posters/ColorPalettePicker';
import FontSelector from '@/app/components/posters/FontSelector';
import type { Template, TemplatesData } from '@/types/template';
import templatesJson from '@/data/templates.json';

interface PosterData {
    // VVIP Portrait
    vvipPortrait: File[];

    // Guest Metadata
    fullName: string;
    title: string;
    affiliation: string;
    headshotCredit: string;
    bio: string;

    // Event Metadata
    eventTitle: string;
    department: string;
    eventDate: string;
    eventTime: string;
    venue: string;
    registrationLink: string;
    contactInfo: string;

    // Sponsor Assets
    sponsorLogos: File[];

    // Style Choices
    colors: { primary: string; secondary: string; accent: string };
    headerFont: string;
    bodyFont: string;
    orientation: 'A4' | 'instagram' | 'banner';

    // Delivery Formats
    formats: {
        webPNG: boolean;
        printPDF: boolean;
        socialPresets: boolean;
    };
}

export default function CreatePage() {
    const searchParams = useSearchParams();
    const templateId = searchParams.get('template');

    const templatesData = templatesJson as TemplatesData;
    const selectedTemplate = templateId
        ? templatesData.templates.find(t => t.id === templateId)
        : null;

    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 6;

    // Initialize with template data if available
    const getInitialColors = () => {
        if (selectedTemplate) {
            const bg = selectedTemplate.colors.background;
            const accent = selectedTemplate.colors.accent;
            // Map template colors to poster color format
            return {
                primary: bg.includes('gradient') ? '#667EEA' : bg,
                secondary: selectedTemplate.colors.accent2 || accent,
                accent: accent
            };
        }
        return { primary: '#7c9885', secondary: '#a8c5b0', accent: '#5a7a63' };
    };

    const [posterData, setPosterData] = useState<PosterData>({
        vvipPortrait: [],
        fullName: '',
        title: '',
        affiliation: '',
        headshotCredit: '',
        bio: '',
        eventTitle: '',
        department: '',
        eventDate: '',
        eventTime: '',
        venue: '',
        registrationLink: '',
        contactInfo: '',
        sponsorLogos: [],
        colors: getInitialColors(),
        headerFont: selectedTemplate?.fonts.header || 'Inter',
        bodyFont: selectedTemplate?.fonts.body || 'Roboto',
        orientation: 'A4',
        formats: {
            webPNG: true,
            printPDF: false,
            socialPresets: false,
        },
    });

    // Update colors and fonts when template changes
    useEffect(() => {
        if (selectedTemplate) {
            const bg = selectedTemplate.colors.background;
            const accent = selectedTemplate.colors.accent;
            const newColors = {
                primary: bg.includes('gradient') ? '#667EEA' : bg,
                secondary: selectedTemplate.colors.accent2 || accent,
                accent: accent
            };
            setPosterData(prev => ({
                ...prev,
                colors: newColors,
                headerFont: selectedTemplate.fonts.header,
                bodyFont: selectedTemplate.fonts.body,
            }));
        }
    }, [selectedTemplate]);

    const updateField = <K extends keyof PosterData>(field: K, value: PosterData[K]) => {
        setPosterData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => {
        if (currentStep < totalSteps) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSubmit = async () => {
        try {
            const formData = new FormData();

            // Append files
            if (posterData.vvipPortrait.length > 0) {
                formData.append('vvipPortrait', posterData.vvipPortrait[0]);
            }
            posterData.sponsorLogos.forEach(file => {
                formData.append('sponsorLogos', file);
            });

            // Append JSON data
            formData.append('title', posterData.eventTitle || 'Untitled Poster');
            formData.append('templateId', templateId || 'default');
            formData.append('vvip', JSON.stringify({
                name: posterData.fullName,
                title: posterData.title,
                affiliation: posterData.affiliation,
                headshotCredit: posterData.headshotCredit,
                bio: posterData.bio
            }));
            formData.append('guests', JSON.stringify([])); // Add guest logic if needed
            formData.append('event', JSON.stringify({
                title: posterData.eventTitle,
                department: posterData.department,
                date: posterData.eventDate,
                time: posterData.eventTime,
                venue: posterData.venue,
                registrationLink: posterData.registrationLink,
                contactInfo: posterData.contactInfo
            }));
            formData.append('sponsors', JSON.stringify({})); // Add sponsor metadata if needed
            formData.append('style', JSON.stringify({
                colors: posterData.colors,
                headerFont: posterData.headerFont,
                bodyFont: posterData.bodyFont
            }));
            formData.append('orientation', posterData.orientation);
            formData.append('formats', JSON.stringify(posterData.formats));

            const response = await fetch('http://localhost:3001/api/posters', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', response.status, errorText);
                let errorMessage = 'Failed to create poster';
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || errorJson.error || errorMessage;
                } catch (e) {
                    // If not JSON, use the text
                    errorMessage = errorText.substring(0, 200);
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            console.log('Poster created:', result);
            // alert('Poster generation started! ID: ' + result._id);
            // Redirect to chat/refinement page
            // router.push(`/posters/${result._id}/chat`);
            // Since we are in a client component, we need useRouter
            window.location.href = `/posters/${result._id}/chat`;

        } catch (error: any) {
            console.error('Error submitting poster:', error);
            const errorMsg = error?.message || 'Error creating poster. Please try again.';
            alert(errorMsg);
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <header className={styles.header}>
                <Link href="/dashboard" className={styles.backLink}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back to Dashboard
                </Link>
                <h1 className={styles.logo}>Bess</h1>
            </header>

            {/* Progress Bar */}
            <div className={styles.progressContainer}>
                <div className={styles.progressBar}>
                    <div
                        className={styles.progressFill}
                        style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                    />
                </div>
                <p className={styles.progressText}>
                    Step {currentStep} of {totalSteps}
                </p>
            </div>

            {/* Main Content */}
            <main className={styles.main}>
                {selectedTemplate && (
                    <div className={styles.templateBadge}>
                        <span>Starting from template:</span>
                        <strong>{selectedTemplate.name}</strong>
                    </div>
                )}
                <div className={styles.formCard}>
                    {/* Step 1: VVIP Portrait */}
                    {currentStep === 1 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>VVIP Portrait</h2>
                            <p className={styles.stepDescription}>
                                Upload a high-quality photo of the guest or select an approved PR image
                            </p>
                            <FileUpload
                                label="Upload Portrait"
                                accept="image/*"
                                onFileSelect={(files) => updateField('vvipPortrait', files)}
                                description="Recommended: High-resolution image (min 1000x1000px)"
                            />
                        </div>
                    )}

                    {/* Step 2: Guest Metadata */}
                    {currentStep === 2 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>Guest Information</h2>
                            <p className={styles.stepDescription}>
                                Provide details about the guest speaker or VVIP
                            </p>

                            <div className={styles.formGroup}>
                                <label>Full Name *</label>
                                <input
                                    type="text"
                                    value={posterData.fullName}
                                    onChange={(e) => updateField('fullName', e.target.value)}
                                    placeholder="Dr. Jane Smith"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Title / Role *</label>
                                <input
                                    type="text"
                                    value={posterData.title}
                                    onChange={(e) => updateField('title', e.target.value)}
                                    placeholder="Professor of Computer Science"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Affiliation *</label>
                                <input
                                    type="text"
                                    value={posterData.affiliation}
                                    onChange={(e) => updateField('affiliation', e.target.value)}
                                    placeholder="Stanford University"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Headshot Credit</label>
                                <input
                                    type="text"
                                    value={posterData.headshotCredit}
                                    onChange={(e) => updateField('headshotCredit', e.target.value)}
                                    placeholder="Photo by John Doe"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Short Bio (Optional)</label>
                                <textarea
                                    value={posterData.bio}
                                    onChange={(e) => updateField('bio', e.target.value)}
                                    placeholder="Brief biography or description..."
                                    rows={4}
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 3: Event Metadata */}
                    {currentStep === 3 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>Event Details</h2>
                            <p className={styles.stepDescription}>
                                Provide information about the event
                            </p>

                            <div className={styles.formGroup}>
                                <label>Event Title *</label>
                                <input
                                    type="text"
                                    value={posterData.eventTitle}
                                    onChange={(e) => updateField('eventTitle', e.target.value)}
                                    placeholder="Guest Lecture on AI and Machine Learning"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Department / Organizer *</label>
                                <input
                                    type="text"
                                    value={posterData.department}
                                    onChange={(e) => updateField('department', e.target.value)}
                                    placeholder="Department of Computer Science"
                                    required
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label>Date *</label>
                                    <input
                                        type="date"
                                        value={posterData.eventDate}
                                        onChange={(e) => updateField('eventDate', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Time *</label>
                                    <input
                                        type="time"
                                        value={posterData.eventTime}
                                        onChange={(e) => updateField('eventTime', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Venue *</label>
                                <input
                                    type="text"
                                    value={posterData.venue}
                                    onChange={(e) => updateField('venue', e.target.value)}
                                    placeholder="Main Auditorium, Building A"
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Registration Link / QR Code</label>
                                <input
                                    type="url"
                                    value={posterData.registrationLink}
                                    onChange={(e) => updateField('registrationLink', e.target.value)}
                                    placeholder="https://example.com/register"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Contact Information</label>
                                <input
                                    type="text"
                                    value={posterData.contactInfo}
                                    onChange={(e) => updateField('contactInfo', e.target.value)}
                                    placeholder="contact@example.com or +1 234 567 8900"
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 4: Sponsor Assets */}
                    {currentStep === 4 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>Sponsor Logos</h2>
                            <p className={styles.stepDescription}>
                                Upload sponsor logos and assets (transparent PNG or SVG preferred)
                            </p>
                            <FileUpload
                                label="Upload Sponsor Logos"
                                accept="image/png,image/svg+xml"
                                multiple={true}
                                maxFiles={5}
                                onFileSelect={(files) => updateField('sponsorLogos', files)}
                                description="Upload up to 5 sponsor logos (PNG or SVG format)"
                            />
                        </div>
                    )}

                    {/* Step 5: Style Choices */}
                    {currentStep === 5 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>Style Preferences</h2>
                            <p className={styles.stepDescription}>
                                Customize the look and feel of your poster
                            </p>

                            <ColorPalettePicker
                                label="Color Palette"
                                onColorChange={(colors) => updateField('colors', colors)}
                                defaultColors={posterData.colors}
                            />

                            <FontSelector
                                label="Header Font"
                                type="header"
                                onFontChange={(font) => updateField('headerFont', font)}
                                defaultFont={posterData.headerFont}
                            />

                            <FontSelector
                                label="Body Font"
                                type="body"
                                onFontChange={(font) => updateField('bodyFont', font)}
                                defaultFont={posterData.bodyFont}
                            />

                            <div className={styles.formGroup}>
                                <label>Orientation</label>
                                <div className={styles.orientationGrid}>
                                    <button
                                        type="button"
                                        className={`${styles.orientationBtn} ${posterData.orientation === 'A4' ? styles.active : ''}`}
                                        onClick={() => updateField('orientation', 'A4')}
                                    >
                                        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="1" y="1" width="38" height="48" rx="2" />
                                        </svg>
                                        <span>A4 Portrait</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`${styles.orientationBtn} ${posterData.orientation === 'instagram' ? styles.active : ''}`}
                                        onClick={() => updateField('orientation', 'instagram')}
                                    >
                                        <svg width="30" height="50" viewBox="0 0 30 50" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="1" y="1" width="28" height="48" rx="2" />
                                        </svg>
                                        <span>Instagram Story</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`${styles.orientationBtn} ${posterData.orientation === 'banner' ? styles.active : ''}`}
                                        onClick={() => updateField('orientation', 'banner')}
                                    >
                                        <svg width="50" height="30" viewBox="0 0 50 30" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="1" y="1" width="48" height="28" rx="2" />
                                        </svg>
                                        <span>Banner</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 6: Delivery Formats */}
                    {currentStep === 6 && (
                        <div className={styles.step}>
                            <h2 className={styles.stepTitle}>Delivery Formats</h2>
                            <p className={styles.stepDescription}>
                                Select the output formats you need
                            </p>

                            <div className={styles.formatOptions}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={posterData.formats.webPNG}
                                        onChange={(e) => updateField('formats', {
                                            ...posterData.formats,
                                            webPNG: e.target.checked
                                        })}
                                    />
                                    <div className={styles.checkboxContent}>
                                        <div className={styles.checkboxIcon}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="M21 15l-5-5L5 21" />
                                            </svg>
                                        </div>
                                        <div>
                                            <strong>Web PNG</strong>
                                            <p>Optimized for web and digital displays (RGB)</p>
                                        </div>
                                    </div>
                                </label>

                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={posterData.formats.printPDF}
                                        onChange={(e) => updateField('formats', {
                                            ...posterData.formats,
                                            printPDF: e.target.checked
                                        })}
                                    />
                                    <div className={styles.checkboxContent}>
                                        <div className={styles.checkboxIcon}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                                <rect x="6" y="14" width="12" height="8" />
                                            </svg>
                                        </div>
                                        <div>
                                            <strong>Print PDF (CMYK)</strong>
                                            <p>High-resolution PDF for professional printing</p>
                                        </div>
                                    </div>
                                </label>

                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={posterData.formats.socialPresets}
                                        onChange={(e) => updateField('formats', {
                                            ...posterData.formats,
                                            socialPresets: e.target.checked
                                        })}
                                    />
                                    <div className={styles.checkboxContent}>
                                        <div className={styles.checkboxIcon}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="2" y="2" width="20" height="20" rx="5" />
                                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                            </svg>
                                        </div>
                                        <div>
                                            <strong>Social Media Presets</strong>
                                            <p>Multiple sizes for Instagram, Facebook, Twitter, LinkedIn</p>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className={styles.navigation}>
                        {currentStep > 1 && (
                            <button
                                type="button"
                                className={styles.btnSecondary}
                                onClick={prevStep}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 12H5M12 19l-7-7 7-7" />
                                </svg>
                                Previous
                            </button>
                        )}

                        {currentStep < totalSteps ? (
                            <button
                                type="button"
                                className={styles.btnPrimary}
                                onClick={nextStep}
                            >
                                Next
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </button>
                        ) : (
                            <button
                                type="button"
                                className={styles.btnPrimary}
                                onClick={handleSubmit}
                            >
                                Generate Poster
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
