import React from 'react';
import { ShoppingCart, Menu, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ cartCount, onCartClick, onMenuClick, onLoginClick, onAdminClick }) => {
  const { user, isAdmin, logout, isAuthenticated } = useAuth();

  return (
    <header className="bg-black sticky top-0 z-50 border-b border-[#1a1a1a]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden text-white hover:text-[#c9a962] transition-all duration-300 hover:scale-110"
            onClick={onMenuClick}
          >
            <Menu size={22} />
          </button>

          {/* Logo */}
          <a href="/" className="flex items-center group">
            <h1 className="text-xl font-light text-white tracking-wider transition-all duration-300 group-hover:scale-105">
              <span className="text-[#c9a962] transition-all duration-300 group-hover:text-[#d4b872]">Parfums</span> TRC
            </h1>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-12">
            <a href="/" className="text-gray-400 hover:text-white transition-all duration-300 text-sm tracking-wider uppercase relative group">
              Inicio
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#c9a962] transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="#productos" className="text-gray-400 hover:text-white transition-all duration-300 text-sm tracking-wider uppercase relative group">
              Catálogo
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#c9a962] transition-all duration-300 group-hover:w-full"></span>
            </a>
            <a href="https://wa.me/528712584098?text=Hola%20Uriel%2C%20me%20interesa%20un%20perfume%20de%20Parfums%20TRC" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-all duration-300 text-sm tracking-wider uppercase relative group">
              Contacto
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#c9a962] transition-all duration-300 group-hover:w-full"></span>
            </a>
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Admin Button */}
                {isAdmin && (
                  <button
                    onClick={onAdminClick}
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#c9a962]/20 text-[#c9a962] rounded-lg hover:bg-[#c9a962]/30 transition-colors text-sm"
                  >
                    <Settings size={16} />
                    <span className="hidden md:inline">Admin</span>
                  </button>
                )}
                
                {/* User Menu */}
                <div className="relative group">
                  <button className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                    <User size={20} />
                    <span className="hidden md:inline text-sm">{user?.name?.split(' ')[0]}</span>
                  </button>
                  
                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-2 w-48 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="p-3 border-b border-[#2a2a2a]">
                      <p className="text-white text-sm font-medium">{user?.name}</p>
                      <p className="text-gray-500 text-xs">{user?.email}</p>
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-[#c9a962]/20 text-[#c9a962] rounded">
                        {user?.role}
                      </span>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={onAdminClick}
                        className="w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-[#2a2a2a] transition-colors text-sm"
                      >
                        <Settings size={16} />
                        Panel Admin
                      </button>
                    )}
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-[#2a2a2a] transition-colors text-sm"
                    >
                      <LogOut size={16} />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
              >
                <User size={20} />
                <span className="hidden sm:inline">Ingresar</span>
              </button>
            )}

            {/* Cart */}
            <button 
              onClick={onCartClick}
              className="text-white hover:text-[#c9a962] transition-all duration-300 relative group hover:scale-110"
            >
              <ShoppingCart size={20} className="transition-transform duration-300 group-hover:rotate-12" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#c9a962] text-black text-xs font-medium w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
