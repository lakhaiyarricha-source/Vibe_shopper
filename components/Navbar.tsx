
import React, { useState, useRef, useEffect } from 'react';
import { CATEGORIES, UNIQUE_CUSTOMERS, BUSINESS_USERS } from '../constants';

interface NavbarProps {
  onSearch: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  currentUser: string | null;
  onLogin: (user: string) => void;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSearch, cartCount, onOpenCart, currentUser, onLogin, onLogout }) => {
  const [searchInput, setSearchInput] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isBusinessUser = currentUser && BUSINESS_USERS.includes(currentUser);

  return (
    <nav className="sticky top-0 z-50 text-white shadow-md">
      {/* Top Main Bar */}
      <div className="amazon-blue px-2 md:px-4 py-1.5 flex items-center gap-2 md:gap-4 h-14 md:h-16">
        {/* Logo */}
        <div className="flex items-baseline cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0">
          <span className="text-xl md:text-2xl font-bold tracking-tight">Vibe</span>
          <span className="text-yellow-500 font-bold text-xl md:text-2xl ml-0.5">shopper</span>
          {isBusinessUser && (
            <span className="ml-2 bg-slate-700 text-white text-[10px] px-1.5 py-0.5 rounded font-bold border border-slate-500 uppercase tracking-tighter">Business</span>
          )}
        </div>

        {/* Location (Mock) - Responsive visibility */}
        <div className="hidden lg:flex flex-col cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0 max-w-[120px]">
          <span className="text-[10px] text-gray-400 leading-none">Deliver to</span>
          <div className="flex items-center text-xs font-bold truncate">
            <i className="fa-solid fa-location-dot mr-1"></i>
            <span>United States</span>
          </div>
        </div>

        {/* Search Bar - Flex 1 allows it to take available space */}
        <form onSubmit={handleSearchSubmit} className="flex-1 flex h-10 min-w-0">
          <div className="hidden sm:flex items-center">
            <select className="bg-gray-100 text-gray-700 text-[11px] px-2 h-full rounded-l border-r border-gray-300 outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer">
              <option>All</option>
              <option>Grocery</option>
              <option>Business Supplies</option>
              <option>Health</option>
            </select>
          </div>
          <input
            type="text"
            className="flex-1 min-w-0 px-3 text-black outline-none text-sm rounded-l sm:rounded-none"
            placeholder="Search Vibe Shopper"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="amazon-yellow px-4 rounded-r text-black hover:bg-yellow-500 transition-colors shrink-0">
            <i className="fa-solid fa-magnifying-glass"></i>
          </button>
        </form>

        {/* Account & Lists */}
        <div 
          ref={dropdownRef}
          className="relative flex flex-col cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0 min-w-0 max-w-[100px] md:max-w-[150px]"
          onClick={() => setShowUserDropdown(!showUserDropdown)}
        >
          <span className="text-[10px] md:text-xs leading-tight truncate">Hello, {currentUser || 'sign in'}</span>
          <span className="text-xs md:text-sm font-bold flex items-center leading-tight">
            <span className="hidden sm:inline truncate">Account & Lists</span>
            <span className="sm:hidden">Account</span>
            <i className="fa-solid fa-caret-down ml-1 text-[10px]"></i>
          </span>
          
          {showUserDropdown && (
            <div className="absolute top-full right-0 mt-1 w-56 bg-white text-black shadow-2xl rounded-sm py-4 z-[100] border border-gray-200">
              <div className="px-4 pb-2 border-b border-gray-100 mb-2">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Login as Customer</p>
                <div className="max-h-40 overflow-y-auto custom-scrollbar">
                  {UNIQUE_CUSTOMERS.map(customer => (
                    <button
                      key={customer}
                      onClick={(e) => { 
                        e.stopPropagation();
                        onLogin(customer); 
                        setShowUserDropdown(false); 
                      }}
                      className={`block w-full text-left text-sm py-1.5 px-2 rounded hover:bg-gray-100 hover:text-orange-600 transition-colors ${currentUser === customer ? 'font-bold text-orange-600 bg-orange-50' : ''}`}
                    >
                      {customer}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 pb-2 mb-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <i className="fa-solid fa-briefcase"></i> Business Login
                </p>
                <div className="space-y-1">
                  {BUSINESS_USERS.map(user => (
                    <button
                      key={user}
                      onClick={(e) => { 
                        e.stopPropagation();
                        onLogin(user); 
                        setShowUserDropdown(false); 
                      }}
                      className={`block w-full text-left text-sm py-1.5 px-2 rounded hover:bg-slate-100 hover:text-blue-700 transition-colors ${currentUser === user ? 'font-bold text-blue-700 bg-blue-50' : ''}`}
                    >
                      {user}
                    </button>
                  ))}
                </div>
              </div>

              {currentUser && (
                <div className="px-4 pt-2 border-t border-gray-100">
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation();
                      onLogout(); 
                      setShowUserDropdown(false); 
                    }}
                    className="text-xs text-blue-600 font-semibold hover:underline hover:text-orange-600 w-full text-left"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Orders - Hidden on mobile to prevent overlapping */}
        <div className="hidden md:flex flex-col cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0">
          <span className="text-[10px] md:text-xs leading-none">Returns</span>
          <span className="text-xs md:text-sm font-bold">& Orders</span>
        </div>

        {/* Cart */}
        <div 
          onClick={onOpenCart}
          className="relative flex items-end cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0"
        >
          <div className="relative">
            <span className="absolute -top-1 left-2 text-orange-400 font-bold text-base leading-none bg-amazon-blue px-0.5">{cartCount}</span>
            <i className="fa-solid fa-cart-shopping text-2xl md:text-3xl"></i>
          </div>
          <span className="text-xs md:text-sm font-bold hidden sm:inline ml-1 mb-0.5">Cart</span>
        </div>
      </div>

      {/* Sub-nav Category Bar */}
      <div className="amazon-light-blue px-2 md:px-4 py-1 flex items-center space-x-2 md:space-x-4 overflow-x-auto no-scrollbar whitespace-nowrap text-xs md:text-sm">
        <div className="flex items-center cursor-pointer font-bold hover:outline hover:outline-1 outline-white p-1 shrink-0">
          <i className="fa-solid fa-bars mr-1"></i>
          <span>All</span>
        </div>
        {CATEGORIES.slice(1).map((cat) => (
          <span key={cat} className="cursor-pointer hover:outline hover:outline-1 outline-white p-1 shrink-0">{cat}</span>
        ))}
        {isBusinessUser && (
          <span className="cursor-pointer text-yellow-500 font-bold hover:outline hover:outline-1 outline-white p-1 shrink-0">Business Deals</span>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
