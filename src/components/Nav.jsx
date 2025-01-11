import React, { useEffect, useState } from "react";
import Logo from "../assets/plyaz logo.svg";
import { Link } from "react-router-dom";

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Function to detect scroll position
  const handleScroll = () => {
    if (window.scrollY > 50) {
      setScrolled(true);
    } else {
      setScrolled(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed w-full z-10 transition-colors duration-300 ${
        scrolled ? "bg-gray-900/90 backdrop-blur-sm shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 flex justify-between items-center h-[70px]">
        {/* Logo */}
        <div className="text-2xl font-bold">
          <Link to="/">
            <img
              src={Logo}
              className="w-[60px] h-[60px] sm:w-[80px] sm:h-[80px]"
              alt="Logo"
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-6 items-center">
          <Link
            to="/Players"
            className="text-gray-300 hover:text-white max-sm:text-[10px]"
          >
            For Players
          </Link>
          <Link
            to="/Investors"
            className="text-gray-300 hover:text-white max-sm:text-[10px]"
          >
            For Investors
          </Link>
          <button className="max-sm:text-[10px] duration-150 ease-in-out backdrop-blur-sm py-2 px-6 bg-purple-600/30 border-purple-500/50 border rounded-full hover:bg-purple-600/50 transition">
            Connect Wallet
          </button>
          <a href="/whitepaper.pdf" target="blank">
            <button className="max-sm:text-[10px] duration-150 ease-in-out backdrop-blur-sm py-2 px-6 bg-purple-600/30 border-purple-500/50 border rounded-full hover:bg-purple-600/50 transition">
              Read Whitepaper
            </button>
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white focus:outline-none"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {/* Hamburger Icon */}
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="absolute top-[70px] left-0 w-full bg-gray-900/95 backdrop-blur-sm md:hidden">
            <div className="flex flex-col items-center gap-4 py-4">
              <Link
                to="/Players"
                className="text-gray-300 hover:text-white"
                onClick={() => setIsMenuOpen(false)}
              >
                For Players
              </Link>
              <Link
                to="/Investors"
                className="text-gray-300 hover:text-white"
                onClick={() => setIsMenuOpen(false)}
              >
                For Investors
              </Link>
              <button
                className="duration-150 ease-in-out backdrop-blur-sm py-2 px-6 bg-purple-600/30 border-purple-500/50 border rounded-full hover:bg-purple-600/50 transition"
                onClick={() => setIsMenuOpen(false)}
              >
                Connect Wallet
              </button>
              <a href="/whitepaper.pdf" target="blank">
                <button
                  className="duration-150 ease-in-out backdrop-blur-sm py-2 px-6 bg-purple-600/30 border-purple-500/50 border rounded-full hover:bg-purple-600/50 transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Read Whitepaper
                </button>
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Nav;
