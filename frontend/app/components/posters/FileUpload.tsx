'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import styles from './FileUpload.module.css';

interface FileUploadProps {
    label: string;
    accept?: string;
    multiple?: boolean;
    onFileSelect: (files: File[]) => void;
    maxFiles?: number;
    description?: string;
}

export default function FileUpload({
    label,
    accept = 'image/*',
    multiple = false,
    onFileSelect,
    maxFiles = 1,
    description
}: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(Array.from(e.dataTransfer.files));
        }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(Array.from(e.target.files));
        }
    };

    const handleFiles = (files: File[]) => {
        const validFiles = files.slice(0, maxFiles);
        setUploadedFiles(validFiles);
        onFileSelect(validFiles);

        // Create previews for images
        const newPreviews: string[] = [];
        validFiles.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    newPreviews.push(reader.result as string);
                    if (newPreviews.length === validFiles.length) {
                        setPreviews(newPreviews);
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    };

    const removeFile = (index: number) => {
        const newFiles = uploadedFiles.filter((_, i) => i !== index);
        const newPreviews = previews.filter((_, i) => i !== index);
        setUploadedFiles(newFiles);
        setPreviews(newPreviews);
        onFileSelect(newFiles);
    };

    const onButtonClick = () => {
        inputRef.current?.click();
    };

    return (
        <div className={styles.container}>
            <label className={styles.label}>{label}</label>
            {description && <p className={styles.description}>{description}</p>}
            
            <div
                className={`${styles.uploadZone} ${dragActive ? styles.dragActive : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className={styles.input}
                    accept={accept}
                    multiple={multiple}
                    onChange={handleChange}
                />
                
                {uploadedFiles.length === 0 ? (
                    <div className={styles.uploadPrompt}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        <p className={styles.uploadText}>
                            <span className={styles.uploadLink}>Click to upload</span> or drag and drop
                        </p>
                        <p className={styles.uploadHint}>
                            {accept === 'image/*' ? 'PNG, JPG, SVG up to 10MB' : accept}
                        </p>
                    </div>
                ) : (
                    <div className={styles.previewGrid}>
                        {previews.map((preview, index) => (
                            <div key={index} className={styles.previewItem}>
                                <img src={preview} alt={uploadedFiles[index].name} className={styles.previewImage} />
                                <button
                                    type="button"
                                    className={styles.removeBtn}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeFile(index);
                                    }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                                <p className={styles.fileName}>{uploadedFiles[index].name}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
