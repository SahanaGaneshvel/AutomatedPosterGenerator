'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Template } from '@/types/template';
import styles from './TemplatePreviewModal.module.css';

interface TemplatePreviewModalProps {
    template: Template | null;
    onClose: () => void;
}

export default function TemplatePreviewModal({ template, onClose }: TemplatePreviewModalProps) {
    const router = useRouter();

    if (!template) return null;

    const handleUseTemplate = () => {
        onClose(); // Close modal first
        router.push(`/posters/new?template=${template.id}`);
    };

    return (
        <div className={styles.backdrop} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <button className={styles.closeBtn} onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>

                <div className={styles.header}>
                    <h2>{template.name}</h2>
                    <span className={styles.categoryBadge}>{template.category}</span>
                </div>

                <p className={styles.description}>{template.description}</p>

                {/* Template Preview Image */}
                <div className={styles.previewImageContainer}>
                    <img
                        src={`/templates/poster${template.id.split('-')[2]}.png`}
                        alt={template.name}
                        className={styles.previewImage}
                    />
                </div>

                <button className={styles.useTemplateBtn} onClick={handleUseTemplate}>Use Template</button>
            </div>
        </div>
    );
}
