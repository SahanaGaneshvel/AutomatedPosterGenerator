'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import styles from './dashboard.module.css';
import TemplateCard from '@/app/components/templates/TemplateCard';
import TemplatePreviewModal from '@/app/components/templates/TemplatePreviewModal';
import type { Template, TemplatesData } from '@/types/template';
import templatesJson from '@/data/templates.json';

export default function Dashboard() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All Templates');
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

    const userName = "Sarah";

    const templatesData = templatesJson as TemplatesData;
    const categories = templatesData.categories;
    const allTemplates = templatesData.templates;

    // Filter templates based on selected category
    const filteredTemplates = useMemo(() => {
        if (activeCategory === 'All Templates') {
            return allTemplates;
        }
        return allTemplates.filter(template => template.category === activeCategory);
    }, [activeCategory, allTemplates]);

    const recentDesigns = [
        { id: 1, title: "Guest Lecture Poster", size: "600 × 279" },
        { id: 2, title: "Workshop Banner", size: "1200 × 627" },
        { id: 3, title: "Event Flyer", size: "800 × 1200" },
        { id: 4, title: "Conference Poster", size: "A4" },
    ];

    return (
        <div className={styles.dashboardContainer}>
            {/* Top Header */}
            <header className={styles.topHeader}>
                <div className={styles.headerLeft}>
                    <Link href="/" className={styles.logoLink}>
                        <h1 className={styles.logoText}>Bess</h1>
                    </Link>
                    <nav className={styles.headerNav}>
                        <Link href="/">Home</Link>
                        <Link href="/templates">Templates</Link>
                        <Link href="/features">Features</Link>
                        <Link href="/pricing">Pricing</Link>
                    </nav>
                </div>

                <div className={styles.headerCenter}>
                    <div className={styles.headerSearch}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search Canva"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className={styles.headerRight}>
                    <button className={styles.createBtn}>Create a design</button>
                    <div className={styles.userAvatar}>
                        <span>{userName.charAt(0)}</span>
                    </div>
                </div>
            </header>

            {/* Main Layout */}
            <div className={styles.mainLayout}>
                {/* Left Sidebar */}
                <aside className={styles.sidebar}>
                    <nav className={styles.sidebarNav}>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span>Recommended</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <path d="M21 15l-5-5L5 21" />
                            </svg>
                            <span>All designs</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 6v6l4 2" />
                            </svg>
                            <span>Recent</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>Shared</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M12 1v6m0 6v6m8.66-13.66l-4.24 4.24m-4.24 4.24l-4.24 4.24M23 12h-6m-6 0H1m20.66 8.66l-4.24-4.24m-4.24-4.24l-4.24-4.24" />
                            </svg>
                            <span>Brand Kit</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            <span>Planner</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            </svg>
                            <span>AI Folders</span>
                        </button>
                        <button className={styles.navItem}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                            <span>Trash</span>
                        </button>
                    </nav>
                </aside>

                {/* Main Content */}
                <main className={styles.mainContent}>
                    {/* Hero Banner */}
                    <section className={styles.heroBanner}>
                        <div className={styles.heroContent}>
                            <h1>Design anything.</h1>
                            <p>&ldquo;You may think I&rsquo;m small, but I have a universe inside my mind&rdquo; — Yoko Ono</p>
                        </div>
                        <div className={styles.heroDecor}>
                            <div className={styles.circle1}></div>
                            <div className={styles.circle2}></div>
                            <div className={styles.star1}>✦</div>
                            <div className={styles.star2}>✦</div>
                        </div>
                    </section>

                    {/* Category Tabs */}
                    <section className={styles.categoryTabs}>
                        <div className={styles.tabsWrapper}>
                            {categories.map((category: string) => (
                                <button
                                    key={category}
                                    className={`${styles.tab} ${activeCategory === category ? styles.tabActive : ''}`}
                                    onClick={() => setActiveCategory(category)}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                        <button className={styles.customSizeBtn}>Custom Size</button>
                    </section>

                    {/* Templates Grid */}
                    <section className={styles.templatesSection}>
                        <div className={styles.templatesGrid}>
                            {filteredTemplates.map((template) => (
                                <TemplateCard
                                    key={template.id}
                                    template={template}
                                    onClick={() => setSelectedTemplate(template)}
                                />
                            ))}
                        </div>
                    </section>

                    {/* Recent Designs */}
                    <section className={styles.recentSection}>
                        <div className={styles.sectionHeader}>
                            <h2>Recent designs</h2>
                            <Link href="/designs" className={styles.seeAll}>See all</Link>
                        </div>
                        <div className={styles.recentGrid}>
                            {recentDesigns.map((design) => (
                                <div key={design.id} className={styles.recentCard}>
                                    <div className={styles.recentPreview}>
                                        <div className={styles.placeholderImg}>
                                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="M21 15l-5-5L5 21" />
                                            </svg>
                                        </div>
                                        <div className={styles.sizeLabel}>{design.size}</div>
                                    </div>
                                    <h4>{design.title}</h4>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>
            </div>

            {/* Template Preview Modal */}
            <TemplatePreviewModal
                template={selectedTemplate}
                onClose={() => setSelectedTemplate(null)}
            />
        </div>
    );
}
