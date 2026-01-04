'use client';

import { useState } from 'react';
import styles from './FontSelector.module.css';

interface FontSelectorProps {
    label: string;
    type: 'header' | 'body';
    onFontChange: (font: string) => void;
    defaultFont?: string;
}

const availableFonts = [
    'Inter',
    'Roboto',
    'Outfit',
    'Poppins',
    'Montserrat',
    'Open Sans',
    'Lato',
    'Raleway',
    'Playfair Display',
    'Merriweather',
    'Source Sans Pro',
    'Nunito',
    'Ubuntu',
    'PT Sans',
    'Oswald',
];

export default function FontSelector({ label, type, onFontChange, defaultFont }: FontSelectorProps) {
    const [selectedFont, setSelectedFont] = useState(defaultFont || availableFonts[0]);
    const [isOpen, setIsOpen] = useState(false);

    const handleFontSelect = (font: string) => {
        setSelectedFont(font);
        onFontChange(font);
        setIsOpen(false);
    };

    return (
        <div className={styles.container}>
            <label className={styles.label}>{label}</label>

            <div className={styles.selectWrapper}>
                <button
                    type="button"
                    className={styles.selectButton}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <span style={{ fontFamily: selectedFont }}>{selectedFont}</span>
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                    >
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </button>

                {isOpen && (
                    <div className={styles.dropdown}>
                        {availableFonts.map((font) => (
                            <button
                                key={font}
                                type="button"
                                className={`${styles.fontOption} ${selectedFont === font ? styles.selected : ''}`}
                                onClick={() => handleFontSelect(font)}
                                style={{ fontFamily: font }}
                            >
                                {font}
                                {selectedFont === font && (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.preview}>
                <p style={{ fontFamily: selectedFont }}>
                    {type === 'header'
                        ? 'The quick brown fox jumps over the lazy dog'
                        : 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'}
                </p>
            </div>
        </div>
    );
}
