'use client';

import { useState, useRef, useEffect } from 'react';

interface ContentInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function ContentInput({ 
  value, 
  onChange, 
  placeholder = "Paste or type content to moderate..." 
}: ContentInputProps) {
  const divRef = useRef<HTMLDivElement>(null);

  const handleInput = () => {
    if (divRef.current) {
      const text = divRef.current.innerText || '';
      onChange(text);
    }
  };
  useEffect(() => {
    if (divRef.current) {
      divRef.current.style.height = 'auto';
      divRef.current.style.height = `${Math.max(80, divRef.current.scrollHeight)}px`;
    }
  }, [value]);
  return (
    <div
      ref={divRef}
      contentEditable
      onInput={handleInput}
      className="w-full min-h-[120px] p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
      suppressContentEditableWarning={true}
      style={{ whiteSpace: 'pre-wrap' }}
    >
      {value || (
        <span className="text-gray-400">{placeholder}</span>
      )}
    </div>
  );
}