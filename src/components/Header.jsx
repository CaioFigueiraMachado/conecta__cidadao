import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, Menu, X, User, ChevronDown } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navLinks = [
    { to: '/', label: 'Início' },
    { to: '/quem-somos', label: 'Quem Somos' },
    { to: '/problematica', label: 'Problemática' },
    { to: '/mapa', label: 'Mapa Interativo' },
    { to: '/parceiro', label: 'Seja Parceiro' },
    { to: '/beneficios', label: 'Benefícios' },
  ];

  const profilePic = user?.profilepic || user?.profilePic;

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <img src="/logo.png" alt="Logo Conecta Cidadão" className="w-10 h-10 object-contain" />
              <span className="font-bold text-xl text-slate-800">
                Conecta <span className="font-normal text-slate-500">Cidadão</span>
              </span>
            </Link>
          </div>

          {/* Navegação Desktop */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map(({ to, label }) => {
              const isActive = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Área do Usuário / Auth */}
          <div className="flex items-center gap-2">
            {user ? (
              /* Dropdown do usuário logado */
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl transition-all"
                >
                  <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                    {profilePic
                      ? <img src={profilePic} className="w-full h-full object-cover" alt="Foto de perfil" />
                      : user.name?.charAt(0).toUpperCase()
                    }
                  </div>
                  <span className="text-sm font-semibold text-slate-700 hidden sm:block max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-slate-100 shadow-xl z-50 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                    {/* Info do usuário */}
                    <div className="px-4 py-3 border-b border-slate-50">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user.role}</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                    </div>

                    <Link
                      to={`/dashboard/${user.role}`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <LayoutDashboard size={15} className="text-slate-400" />
                      Meu Dashboard
                    </Link>

                    <Link
                      to="/perfil"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <User size={15} className="text-slate-400" />
                      Meu Perfil
                    </Link>

                    <div className="border-t border-slate-100">
                      <button
                        onClick={() => { setDropdownOpen(false); logout(); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        Sair do Sistema
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-xl transition-all shadow-lg shadow-blue-100 active:scale-95"
              >
                ENTRAR
              </Link>
            )}

            {/* Menu Hambúrguer (Mobile) */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {/* Menu Mobile Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 animate-in slide-in-from-top-4 duration-300">
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 text-base font-bold text-slate-600 hover:bg-slate-50 rounded-xl"
              >
                {label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to={`/dashboard/${user.role}`} onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 font-bold text-blue-600 hover:bg-blue-50 rounded-xl">
                  Meu Dashboard
                </Link>
                <Link to="/perfil" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 font-bold text-slate-600 hover:bg-slate-50 rounded-xl">
                  Meu Perfil
                </Link>
                <button onClick={() => { setIsMenuOpen(false); logout(); }} className="w-full text-left px-4 py-3 font-bold text-red-500 hover:bg-red-50 rounded-xl">
                  Sair do Sistema
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-4 text-center font-black text-white bg-blue-600 rounded-2xl shadow-lg shadow-blue-100"
              >
                ENTRAR NO SISTEMA
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
