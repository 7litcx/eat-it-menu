import React from 'react';
import { Menu, ExternalLink, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Header({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 h-18 flex items-center justify-between px-6">
      {/* Mobile Menu Toggle Button */}
      <button
        onClick={onMenuClick}
        className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 lg:hidden"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Title / Status */}
      <div className="flex items-center space-x-3 space-x-reverse">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs font-bold text-gray-600 hidden sm:inline">
          نظام المنيو متصل بالخدمة الفورية (Realtime)
        </span>
      </div>

      {/* Action links */}
      <div className="flex items-center space-x-3 space-x-reverse">
        {/* Customer Menu Link */}
        <Link
          to="/menu"
          target="_blank"
          className="inline-flex items-center space-x-2 space-x-reverse text-xs font-bold text-primary-600 bg-orange-50 hover:bg-orange-100 px-3 py-2 rounded-xl transition-colors"
        >
          <span>عرض منيو العميل</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}
