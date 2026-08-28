"use client";

import { ReactNode } from "react";

export default function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1E2329] border border-[#2B3139] rounded-2xl shadow-xl w-[95%] max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-white">{title || "แจ้งเตือน"}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#0B0E11] border border-[#2B3139] text-[#848E9C] hover:text-white">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
