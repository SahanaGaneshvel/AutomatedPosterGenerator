'use client';

import { useState } from 'react';
import styles from './ColorPalettePicker.module.css';

interface ColorPalettePickerProps {
    label: string;
    onColorChange: (colors: { primary: string; secondary: string; accent: string }) => void;
    defaultColors?: { primary: string; secondary: string; accent: string };
}

const predefinedPalettes = [
    { name: 'Sage Green', primary: '#7c9885', secondary: '#a8c5b0', accent: '#5a7a63' },
    { name: 'Ocean Blue', primary: '#4a90e2', secondary: '#7bb3f0', accent: '#2e5f8f' },
    { name: 'Sunset Orange', primary: '#ff6b6b', secondary: '#ffa07a', accent: '#d94545' },
    { name: 'Royal Purple', primary: '#9b59b6', secondary: '#c39bd3', accent: '#7d3c98' },
    { name: 'Forest Green', primary: '#27ae60', secondary: '#58d68d', accent: '#1e8449' },
    { name: 'Crimson Red', primary: '#e74c3c', secondary: '#ec7063', accent: '#c0392b' },
    { name: 'Golden Yellow', primary: '#f39c12', secondary: '#f8c471', accent: '#d68910' },
    { name: 'Teal', primary: '#16a085', secondary: '#48c9b0', accent: '#117a65' },
];

export default function ColorPalettePicker({ label, onColorChange, defaultColors }: ColorPalettePickerProps) {
    const [selectedPalette, setSelectedPalette] = useState(0);
    const [customMode, setCustomMode] = useState(false);
    const [customColors, setCustomColors] = useState(
        defaultColors || predefinedPalettes[0]
    );

    const handlePaletteSelect = (index: number) => {
        setSelectedPalette(index);
        setCustomMode(false);
        onColorChange(predefinedPalettes[index]);
    };

    const handleCustomColorChange = (key: 'primary' | 'secondary' | 'accent', value: string) => {
        const newColors = { ...customColors, [key]: value };
        setCustomColors(newColors);
        onColorChange(newColors);
    };

    return (
        <div className={styles.container}>
            <label className={styles.label}>{label}</label>

            <div className={styles.palettesGrid}>
                {predefinedPalettes.map((palette, index) => (
                    <button
                        key={index}
                        type="button"
                        className={`${styles.paletteCard} ${selectedPalette === index && !customMode ? styles.selected : ''}`}
                        onClick={() => handlePaletteSelect(index)}
                    >
                        <div className={styles.colorSwatches}>
                            <div className={styles.swatch} style={{ backgroundColor: palette.primary }} />
                            <div className={styles.swatch} style={{ backgroundColor: palette.secondary }} />
                            <div className={styles.swatch} style={{ backgroundColor: palette.accent }} />
                        </div>
                        <span className={styles.paletteName}>{palette.name}</span>
                    </button>
                ))}
            </div>

            <button
                type="button"
                className={styles.customBtn}
                onClick={() => setCustomMode(!customMode)}
            >
                {customMode ? '− Hide Custom Colors' : '+ Custom Colors'}
            </button>

            {customMode && (
                <div className={styles.customColors}>
                    <div className={styles.colorInput}>
                        <label>Primary Color</label>
                        <div className={styles.inputWrapper}>
                            <input
                                type="color"
                                value={customColors.primary}
                                onChange={(e) => handleCustomColorChange('primary', e.target.value)}
                            />
                            <input
                                type="text"
                                value={customColors.primary}
                                onChange={(e) => handleCustomColorChange('primary', e.target.value)}
                                className={styles.hexInput}
                            />
                        </div>
                    </div>
                    <div className={styles.colorInput}>
                        <label>Secondary Color</label>
                        <div className={styles.inputWrapper}>
                            <input
                                type="color"
                                value={customColors.secondary}
                                onChange={(e) => handleCustomColorChange('secondary', e.target.value)}
                            />
                            <input
                                type="text"
                                value={customColors.secondary}
                                onChange={(e) => handleCustomColorChange('secondary', e.target.value)}
                                className={styles.hexInput}
                            />
                        </div>
                    </div>
                    <div className={styles.colorInput}>
                        <label>Accent Color</label>
                        <div className={styles.inputWrapper}>
                            <input
                                type="color"
                                value={customColors.accent}
                                onChange={(e) => handleCustomColorChange('accent', e.target.value)}
                            />
                            <input
                                type="text"
                                value={customColors.accent}
                                onChange={(e) => handleCustomColorChange('accent', e.target.value)}
                                className={styles.hexInput}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
