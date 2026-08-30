"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-black border-b border-white/10 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="text-2xl font-black italic gradient-text">
          Whisora
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex gap-8 items-center">
          <Link 
            href="/" 
            className="text-white hover:text-pink-500 transition font-semibold"
          >
            Home
          </Link>
          <Link 
            href="/discover" 
            className="text-white hover:text-pink-500 transition font-semibold"
          >
            Discover
          </Link>
          <Link 
            href="/chat" 
            className="text-white hover:text-pink-500 transition font-semibold"
          >
            Chat
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-white hover:text-pink-500 transition"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-black border-t border-white/10 py-4 px-4 space-y-2">
          <Link 
            href="/" 
            className="block text-white hover:text-pink-500 py-2 font-semibold transition"
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>
          <Link 
            href="/discover" 
            className="block text-white hover:text-pink-500 py-2 font-semibold transition"
            onClick={() => setIsOpen(false)}
          >
            Discover
          </Link>
          <Link 
            href="/chat" 
            className="block text-white hover:text-pink-500 py-2 font-semibold transition"
            onClick={() => setIsOpen(false)}
          >
            Chat
          </Link>
        </div>
      )}
    </nav>
  );
}
