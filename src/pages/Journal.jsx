import React, { useState, useEffect, useRef } from 'react';
import { Save, Sparkles, Image as ImageIcon, Smile, X } from 'lucide-react';

const Journal = () => {
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);
    const [mood, setMood] = useState('neutral');
    const [aiNote, setAiNote] = useState(null);
    const [elements, setElements] = useState([]); // Scrapbook elements
    const fileInputRef = useRef(null);
    const [isHoveringElement, setIsHoveringElement] = useState(null);

    // Auto-save simulation
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (content) setSaving(true);
            setTimeout(() => setSaving(false), 800);
        }, 2000);
        return () => clearTimeout(timeout);
    }, [content]);

    // AI "Margin Note" Simulation
    const handleAiReflect = () => {
        setAiNote("It seems like you're carrying a lot of weight today. Remember, you don't have to solve it all right now.");
    };

    // Scrapbook: Add Image
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newElement = {
                    id: Date.now(),
                    type: 'image',
                    src: e.target.result,
                    x: Math.random() * 200, // Random placement
                    y: Math.random() * 200,
                    rotation: (Math.random() - 0.5) * 10, // Slight random rotation
                    scale: 1,
                };
                setElements(prev => [...prev, newElement]);
            };
            reader.readAsDataURL(file);
        }
    };

    // Scrapbook: Add Sticker
    const addSticker = (stickerUrl) => {
        const newElement = {
            id: Date.now(),
            type: 'sticker',
            src: stickerUrl,
            x: Math.random() * 200 + 50,
            y: Math.random() * 200 + 50,
            rotation: (Math.random() - 0.5) * 20,
            scale: 1,
        };
        setElements(prev => [...prev, newElement]);
    };

    // Draggable Logic (Simple Mouse Events)
    const handleMouseDown = (e, id) => {
        e.preventDefault(); // Prevent text selection
        const element = elements.find(el => el.id === id);
        const startX = e.clientX - element.x;
        const startY = e.clientY - element.y;

        const handleMouseMove = (moveEvent) => {
            setElements(prev => prev.map(el => {
                if (el.id === id) {
                    return { ...el, x: moveEvent.clientX - startX, y: moveEvent.clientY - startY };
                }
                return el;
            }));
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    // Delete Element
    const removeElement = (id) => {
        setElements(prev => prev.filter(el => el.id !== id));
    };

    const dateOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('en-US', dateOptions);

    // Mock Stickers (using emoji/simple svg placeholders for now for speed)
    const stickers = ['🌿', '✨', '🌙', '❤️', '🦋'];

    return (
        <div className="book-container relative flex flex-col md:flex-row gap-8 animate-fade-in">
            {/* The Page (Scrapbook Canvas) */}
            <div className="flex-1 min-h-[85vh] bg-white shadow-book rounded-r-lg md:rounded-lg p-8 md:p-12 relative transition-all duration-500 overflow-hidden group">

                {/* Canvas Controls (Visible on Hover/Focus) */}
                <div className="absolute top-4 right-4 flex gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 p-2 rounded-full shadow-sm backdrop-blur-sm">
                    <button onClick={() => fileInputRef.current.click()} className="p-2 text-ink-500 hover:text-brand-600 rounded-full hover:bg-brand-50 transition-colors" title="Add Photo">
                        <ImageIcon size={20} />
                    </button>
                    <div className="h-6 w-px bg-brand-100 mx-1 self-center" />
                    {stickers.map(s => (
                        <button key={s} onClick={() => addSticker(s)} className="text-xl hover:scale-110 transition-transform px-1">
                            {s}
                        </button>
                    ))}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>

                {/* Header: Date & Mood */}
                <div className="flex items-center justify-between mb-8 relative z-10">
                    <div className="font-serif text-ink-500 italic text-sm select-none">{today}</div>
                    <div className="flex gap-2">
                        {['calm', 'heavy', 'full', 'low'].map(m => (
                            <button
                                key={m}
                                onClick={() => setMood(m)}
                                className={`w-3 h-8 rounded-b-md transition-all ${mood === m ? '-mt-2' : 'mt-0 hover:-mt-1'} 
                                    ${m === 'calm' ? 'bg-mood-calm' :
                                        m === 'heavy' ? 'bg-mood-heavy' :
                                            m === 'full' ? 'bg-mood-full' : 'bg-mood-low'}`}
                                aria-label={`Set mood to ${m}`}
                            />
                        ))}
                    </div>
                </div>

                {/* Prompt */}
                <div className="mb-8 pl-4 border-l-2 border-brand-200 text-ink-500 font-serif italic text-lg hover:text-brand-600 cursor-pointer transition-colors relative z-10" onClick={handleAiReflect}>
                    "What are you holding quietly today?"
                </div>

                {/* Scrapbook Elements Layer */}
                {elements.map(el => (
                    <div
                        key={el.id}
                        onMouseDown={(e) => handleMouseDown(e, el.id)}
                        onMouseEnter={() => setIsHoveringElement(el.id)}
                        onMouseLeave={() => setIsHoveringElement(null)}
                        style={{
                            position: 'absolute',
                            left: el.x,
                            top: el.y,
                            transform: `rotate(${el.rotation}deg) scale(${el.scale})`,
                            zIndex: 15,
                            cursor: 'grab'
                        }}
                        className="group/element"
                    >
                        {el.type === 'image' ? (
                            <div className="relative">
                                <img src={el.src} alt="scrapbook" className="max-w-[200px] rounded shadow-md border-4 border-white transform transition-transform hover:scale-[1.02]" draggable={false} />
                                {isHoveringElement === el.id && (
                                    <button onClick={() => removeElement(el.id)} className="absolute -top-2 -right-2 bg-white text-ink-900 rounded-full p-1 shadow-md hover:bg-red-50 hover:text-red-500">
                                        <X size={12} />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="text-4xl filter drop-shadow-sm select-none relative">
                                {el.src}
                                {isHoveringElement === el.id && (
                                    <button onClick={() => removeElement(el.id)} className="absolute -top-4 -right-4 bg-white/80 text-ink-900 rounded-full p-1 shadow-sm hover:text-red-500">
                                        <X size={10} />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                ))}

                {/* Main Text Editor (Base Layer) */}
                <textarea
                    className="w-full h-full min-h-[60vh] bg-transparent border-none resize-none focus:ring-0 p-0 font-serif text-lg leading-loose text-ink-900 placeholder:text-ink-300 focus:outline-none relative z-0"
                    placeholder="Start writing..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    spellCheck={false}
                />

                {/* Footer status */}
                <div className="absolute bottom-4 right-8 text-xs font-sans text-ink-300 transition-opacity duration-500 select-none">
                    {saving ? 'Saving...' : 'Saved'}
                </div>
            </div>

            {/* Margin Notes (AI) */}
            <div className="md:w-64 flex flex-col gap-6 pt-12 md:pt-24 shrink-0">
                {aiNote ? (
                    <div className="bg-paper-100 p-4 rounded-lg border border-brand-100 text-ink-700 font-handwriting text-sm leading-relaxed animate-fade-in relative shadow-page">
                        <div className="absolute -left-2 top-6 w-0 h-0 border-t-[6px] border-t-transparent border-r-[8px] border-r-brand-100 border-b-[6px] border-b-transparent md:block hidden" />
                        <Sparkles size={14} className="text-brand-400 mb-2" />
                        {aiNote}
                        <button onClick={() => setAiNote(null)} className="absolute top-2 right-2 text-ink-300 hover:text-ink-500">
                            &times;
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleAiReflect}
                        className="text-left text-ink-300 hover:text-brand-500 transition-colors text-sm font-serif italic flex items-center gap-2 group"
                    >
                        <Sparkles size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span>Need a reflection?</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default Journal;
