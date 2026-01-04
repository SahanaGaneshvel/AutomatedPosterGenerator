'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function ChatPage() {
    const params = useParams();
    const posterId = params.id as string;

    const [poster, setPoster] = useState<any>(null);
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
        { role: 'assistant', content: 'Hi! I generated your poster. How would you like to tweak it?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(false);
    const [imageLoadError, setImageLoadError] = useState<string | null>(null);

    // Fetch poster data
    useEffect(() => {
        const fetchPoster = async () => {
            if (!posterId) return;

            setIsFetching(true);
            setFetchError(null);

            try {
                console.log(`[ChatPage] Fetching poster ${posterId}...`);
                const res = await fetch(`http://localhost:3001/api/posters/${posterId}`);

                if (!res.ok) {
                    const errorText = await res.text();
                    console.error(`[ChatPage] API error (${res.status}):`, errorText);
                    setFetchError(`Failed to load poster: ${res.status} ${res.statusText}`);
                    setIsFetching(false);
                    return;
                }

                const data = await res.json();
                console.log('[ChatPage] Poster data received:', {
                    id: data._id,
                    status: data.status,
                    hasGeneratedUrl: !!data.generatedUrl,
                    hasLayoutSpec: !!data.layoutSpec,
                    generatedUrl: data.generatedUrl
                });
                setPoster(data);
                setFetchError(null);
                setImageLoadError(null); // Reset image error when new poster data is loaded
            } catch (err: any) {
                console.error('[ChatPage] Error fetching poster:', err);
                setFetchError(`Network error: ${err.message || 'Failed to connect to server'}`);
            } finally {
                setIsFetching(false);
            }
        };

        if (posterId) {
            fetchPoster();

            // Poll for updates (only if poster is not yet generated or failed)
            const interval = setInterval(() => {
                if (posterId && (!poster || (poster.status !== 'generated' && poster.status !== 'failed'))) {
                    fetchPoster();
                }
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [posterId]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch(`http://localhost:3001/api/posters/${posterId}/refine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: userMsg })
            });

            if (res.ok) {
                const data = await res.json();
                setMessages(prev => [...prev, { role: 'assistant', content: 'Sure, I am updating the layout...' }]);
                // Poll for updated poster - check multiple times as refinement may take a few seconds
                let pollCount = 0;
                const maxPolls = 10;
                const pollInterval = setInterval(async () => {
                    pollCount++;
                    try {
                        const posterRes = await fetch(`http://localhost:3001/api/posters/${posterId}`);
                        if (posterRes.ok) {
                            const posterData = await posterRes.json();
                            // Check if poster has been updated (new generatedUrl or layoutSpec changed)
                            if (posterData.generatedUrl && posterData.generatedUrl !== poster?.generatedUrl) {
                                setPoster(posterData);
                                setImageLoadError(null); // Reset image error
                                clearInterval(pollInterval);
                                setMessages(prev => [...prev, { role: 'assistant', content: 'Layout updated! The poster has been refreshed.' }]);
                            } else if (pollCount >= maxPolls) {
                                clearInterval(pollInterval);
                                // Still update even if URL hasn't changed (layout might have changed)
                                setPoster(posterData);
                            }
                        }
                    } catch (err) {
                        console.error('Error fetching updated poster:', err);
                        if (pollCount >= maxPolls) {
                            clearInterval(pollInterval);
                        }
                    }
                }, 1000); // Poll every second
            } else {
                const errorText = await res.text();
                console.error('Refine endpoint error:', res.status, errorText);
                setMessages(prev => [...prev, { role: 'assistant', content: `Sorry, something went wrong. (${res.status})` }]);
            }
        } catch (err) {
            console.error('Error sending message:', err);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Error connecting to server.' }]);
        } finally {
            setLoading(false);
        }
    };

    // Helper to render layout (simplified version of base_poster.html logic)
    const renderPreview = () => {
        // Show error if fetch failed
        if (fetchError) {
            return (
                <div className="text-red-500 flex flex-col items-center justify-center h-full p-4">
                    <div className="text-sm font-semibold mb-2">Error Loading Preview</div>
                    <div className="text-xs text-center">{fetchError}</div>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        // Show loading if poster is not loaded yet
        if (!poster || isFetching) {
            return (
                <div className="text-gray-500 flex flex-col items-center justify-center h-full">
                    <div className="mb-2">Loading preview...</div>
                    {poster?.status && (
                        <div className="text-xs text-gray-400">Status: {poster.status}</div>
                    )}
                </div>
            );
        }

        // If we have a generated URL, show it directly (this is the final rendered poster)
        if (poster.generatedUrl) {
            console.log('[ChatPage] Rendering poster with generatedUrl:', poster.generatedUrl);

            // Show error message if image failed to load
            if (imageLoadError) {
                return (
                    <div className="relative w-full h-full bg-white shadow-lg overflow-hidden rounded-lg flex flex-col items-center justify-center p-4 text-red-500" style={{ aspectRatio: '2/3' }}>
                        <div className="text-sm font-semibold mb-2">Image Failed to Load</div>
                        <div className="text-xs text-center mb-2 break-all">URL: {poster.generatedUrl}</div>
                        <div className="text-xs text-gray-400 mb-4">Check browser console for details</div>
                        <button
                            onClick={() => setImageLoadError(null)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                        >
                            Retry
                        </button>
                    </div>
                );
            }

            return (
                <div className="relative w-full bg-white shadow-lg rounded-lg overflow-hidden" style={{ aspectRatio: '2/3', minHeight: '400px' }}>
                    <img
                        key={`${posterId}-${poster.generatedUrl}`}
                        src={poster.generatedUrl}
                        alt="Generated Poster"
                        className="w-full h-full object-contain"
                        style={{
                            display: 'block',
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                        }}
                        onLoad={(e) => {
                            const img = e.currentTarget;
                            console.log('[ChatPage] Poster image loaded successfully:', {
                                url: poster.generatedUrl,
                                naturalWidth: img.naturalWidth,
                                naturalHeight: img.naturalHeight,
                                displayWidth: img.offsetWidth,
                                displayHeight: img.offsetHeight
                            });
                            setImageLoadError(null);
                        }}
                        onError={() => {
                            const errorUrl = poster.generatedUrl;
                            console.error('[ChatPage] Error loading poster image:', {
                                url: errorUrl,
                                error: 'Image failed to load'
                            });
                            setImageLoadError(errorUrl);
                        }}
                    />
                </div>
            );
        }

        // If we have layoutSpec but no generatedUrl, render from layout
        if (poster?.layoutSpec?.elements) {
            return (
                <div className="relative w-full h-full bg-white shadow-lg overflow-hidden rounded-lg" style={{ aspectRatio: '2/3' }}>
                    {/* Elements */}
                    {poster.layoutSpec.elements.map((el: any, i: number) => (
                        <div
                            key={i}
                            className="absolute"
                            style={{
                                left: `${el.x}%`,
                                top: `${el.y}%`,
                                width: `${el.width}%`,
                                height: `${el.height}%`,
                                fontFamily: el.fontFamily || 'sans-serif',
                                fontSize: `${el.fontSize}vw`,
                                color: el.color || '#000',
                                textAlign: el.textAlign as any,
                                fontWeight: el.fontWeight,
                                zIndex: el.zIndex || 10,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: el.textAlign === 'center' ? 'center' : el.textAlign === 'right' ? 'flex-end' : 'flex-start'
                            }}
                        >
                            {el.type === 'text' ? el.content : (
                                el.content === 'VVIP_PLACEHOLDER' ? (
                                    <div className="w-full h-full bg-gray-300 flex items-center justify-center text-xs">Photo</div>
                                ) : (
                                    <img src={el.content} className="w-full h-full object-cover" alt="" />
                                )
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        // Fallback: show status message
        return (
            <div className="text-gray-500 flex flex-col items-center justify-center h-full p-4">
                <div className="mb-2">
                    {poster.status === 'processing' ? 'Generating poster...' :
                        poster.status === 'draft' ? 'Poster is being created...' :
                            'No preview available'}
                </div>
                {poster.status && (
                    <div className="text-xs text-gray-400">Status: {poster.status}</div>
                )}
                {!poster.generatedUrl && !poster.layoutSpec && (
                    <div className="text-xs text-gray-400 mt-2 text-center">
                        Waiting for poster generation to complete...
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Left: Preview */}
            <div className="w-1/2 p-8 flex items-center justify-center bg-gray-200 overflow-auto">
                <div className="w-full max-w-md" style={{ minHeight: '500px' }}>
                    {renderPreview()}
                </div>
            </div>

            {/* Right: Chat */}
            <div className="w-1/2 flex flex-col bg-white border-l border-gray-200">
                <header className="p-4 border-b flex justify-between items-center">
                    <h1 className="text-xl font-bold">Refine Poster</h1>
                    <Link href="/dashboard" className="text-blue-600 hover:underline">Done</Link>
                </header>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'
                                }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {loading && <div className="text-gray-400 text-sm">Thinking...</div>}
                </div>

                <div className="p-4 border-t">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="e.g., Make the title bigger, change color to blue..."
                            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            Send
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
