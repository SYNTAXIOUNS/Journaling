import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import Compressor from 'compressorjs';

const ImageUpload = ({ onUpload, maxSize = 5 }) => {
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        // Validate file size (before compression)
        if (file.size > maxSize * 1024 * 1024) {
            alert(`File size must be less than ${maxSize}MB`);
            return;
        }

        setUploading(true);

        try {
            // Compress image
            new Compressor(file, {
                quality: 0.8,
                maxWidth: 1200,
                maxHeight: 1200,
                success: (compressedFile) => {
                    // Create preview
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        setPreview(reader.result);
                        setUploading(false);
                    };
                    reader.readAsDataURL(compressedFile);

                    // Pass compressed file to parent
                    onUpload(compressedFile);
                },
                error: (err) => {
                    console.error('Compression error:', err);
                    setUploading(false);
                    alert('Failed to compress image');
                }
            });
        } catch (error) {
            console.error('Upload error:', error);
            setUploading(false);
            alert('Failed to process image');
        }
    };

    const clearPreview = () => {
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        onUpload(null);
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
            <p className="text-xs font-bold text-slate-700 mb-3">📷 Tambah Foto</p>

            {!preview ? (
                <label className="block cursor-pointer">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        disabled={uploading}
                    />
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all text-center">
                        {uploading ? (
                            <div className="flex flex-col items-center gap-2">
                                <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent" />
                                <p className="text-xs text-slate-600">Memproses...</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <Upload size={24} className="text-slate-400" />
                                <p className="text-xs text-slate-600">
                                    <span className="font-medium text-indigo-600">Klik untuk upload</span>
                                    <br />
                                    Max {maxSize}MB
                                </p>
                            </div>
                        )}
                    </div>
                </label>
            ) : (
                <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-auto max-h-48 object-cover"
                    />
                    <button
                        onClick={clearPreview}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            <p className="text-[10px] text-slate-400 mt-2">
                Foto akan dikompresi otomatis
            </p>
        </div>
    );
};

export default ImageUpload;
