'use client';

import { useState, useEffect, useRef } from 'react';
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

    // Fetch poster data
    useEffect(() => {
        const fetchPoster = async () => {
            try {
                const res = await fetch(`http://localhost:3001/api/posters/${posterId}`);
                if (res.ok) {
                    const data = await res.json();
                    setPoster(data);
                }
            } catch (err) {
                console.error('Error fetching poster:', err);
            }
        };
        if (posterId) fetchPoster();

        // Poll for updates
        const interval = setInterval(() => {
            if (posterId) fetchPoster();
        }, 3000);
        return () => clearInterval(interval);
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
                setMessages(prev => [...prev, { role: 'assistant', content: 'Sure, I am updating the layout...' }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong.' }]);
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
        if (!poster?.layoutSpec?.elements) return <div className="text-gray-500">Loading preview...</div>;

        return (
            <div className="relative w-full h-full bg-white shadow-lg overflow-hidden" style={{ aspectRatio: '2/3' }}>
                {/* Background (using generatedUrl if available, or color) */}
                {poster.generatedUrl && (
                    <img src={poster.generatedUrl} alt="Background" className="absolute inset-0 w-full h-full object-cover" />
                )}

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
                            fontSize: `${el.fontSize}vw`, // Note: vw is relative to viewport, might need adjustment for container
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
                                <img src={el.content} className="w-full h-full object-cover" />
                            )
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Left: Preview */}
            <div className="w-1/2 p-8 flex items-center justify-center bg-gray-200">
                <div className="h-full max-w-md">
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
