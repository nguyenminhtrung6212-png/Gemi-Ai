
import React from 'react';

interface MenuProps {
    onOpenPersonalization: (type: 'hobbies' | 'schedule' | 'topics') => void;
}

const Menu: React.FC<MenuProps> = ({ onOpenPersonalization }) => {
    return (
        <div className="absolute top-full left-4 mt-2 w-64 bg-slate-800 rounded-lg shadow-2xl border border-slate-700 z-50">
            <div className="p-2">
                <div className="px-2 py-1.5 text-xs font-semibold text-slate-400">Cá nhân hóa</div>
                <button
                    onClick={() => onOpenPersonalization('hobbies')}
                    className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 rounded-md transition-colors"
                >
                    Thêm sở thích
                </button>
                <button
                    onClick={() => onOpenPersonalization('schedule')}
                    className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 rounded-md transition-colors"
                >
                    Thêm lịch trình
                </button>
                <button
                    onClick={() => onOpenPersonalization('topics')}
                    className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 rounded-md transition-colors"
                >
                    Thêm chủ đề yêu thích
                </button>
            </div>
        </div>
    );
};

export default Menu;
