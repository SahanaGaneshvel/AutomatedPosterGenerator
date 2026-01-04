import React from 'react';
import { Template } from '@/types/template';
import styles from './TemplateCard.module.css';

interface TemplateCardProps {
    template: Template;
    onClick: () => void;
}

export default function TemplateCard({ template, onClick }: TemplateCardProps) {
    // Determine background style
    const getBackgroundStyle = () => {
        if (template.colors.background.includes('gradient')) {
            return { background: template.colors.background };
        }
        return { backgroundColor: template.colors.background };
    };

    return (
        <div className={styles.card} onClick={onClick}>
            <div className={styles.preview} style={getBackgroundStyle() as React.CSSProperties}>
                {/* Visual poster preview */}
                {/* Visual poster preview */}
                <img
                    src={`/templates/poster${template.id.split('-')[2]}.png`}
                    alt={template.name}
                    className={styles.previewImage}
                />

                {/* Category badge overlay */}
                <div className={styles.categoryBadge}>{template.category}</div>
            </div>

            <div className={styles.info}>
                <h3 className={styles.name}>{template.name}</h3>
                <p className={styles.fonts}>
                    {template.fonts.header}
                </p>
            </div>

            <div className={styles.hoverOverlay}>
                <button className={styles.previewBtn}>Preview</button>
            </div>
        </div>
    );
}
