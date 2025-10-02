
import React, { useState, useEffect, useRef } from 'react';

type ModalType = 'hobbies' | 'schedule' | 'topics';

interface PersonalizationModalProps {
    type: ModalType;
    initialValue: string;
    onSave: (type: ModalType, value: string) => void;
    onClose: () => void;
}

const modalConfig = {
    hobbies: {
        title: "Sở thích của bạn",
        description: "Hãy cho Gemi biết bạn thích làm gì, ví dụ: 'đọc sách khoa học viễn tưởng, chơi game, đi dạo trong công viên'.",
    },
    schedule: {
        title: "Lịch trình của bạn",
        description: "Chia sẻ về hoạt động hằng ngày của bạn để Gemi hiểu bạn hơn, ví dụ: 'buổi sáng đi làm, buổi tối tập gym, cuối tuần đi cà phê với bạn bè'.",
    },
    topics: {
        title: "Chủ đề yêu thích",
        description: "Những chủ đề nào bạn muốn trò chuyện cùng Gemi? Ví dụ: 'công nghệ, triết học, phim ảnh, âm nhạc'.",
    }
};

const PersonalizationModal: React.FC<PersonalizationModalProps> = ({ type, initialValue, onSave, onClose }) => {
    const [value, setValue] = useState(initialValue);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const config = modalConfig[type];

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, []);

    const handleSave = () => {
        onSave(type, value);
    };
    
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-slate-800 rounded-lg shadow-2xl p-6 w-full max-w-md mx-4 border border-slate-700" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-2">{config.title}</h2>
                <p className="text-sm text-slate-400 mb-4">{config.description}</p>
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full bg-slate-700 text-slate-100 rounded-lg p-3 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none transition min-h-[100px]"
                    rows={4}
                />
                <div className="flex justify-end gap-3 mt-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-md bg-slate-600 hover:bg-slate-500 text-white font-semibold transition-colors border border-slate-500"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors border border-blue-500"
                    >
                        Lưu
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PersonalizationModal;