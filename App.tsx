
import React, { useState, useEffect, useMemo } from 'react';
import { Product, CartItem, AIResponse, CurationType } from './types';
import { MOCK_PRODUCTS, getCurationFilter, CURATION_OPTIONS } from './constants';
import { geminiService } from './services/geminiService';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import CartSidebar from './components/CartSidebar';
import ProductModal from './components/ProductModal';
import AISearchSection from './components/AISearchSection';
import BudgetCuration from './components/BudgetCuration';

const App: React.FC = () => {
  const [products] = useState<Product[]>(MOCK_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuration, setSelectedCuration] = useState<CurationType>(null);
  const [aiKeywords, setAiKeywords] = useState<string[]>([]);
  
  const [aiInsights, setAiInsights] = useState<AIResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  // Filter products based on search, curation, and AI results
  const filteredProducts = useMemo(() => {
    let result = products;
    
    if (selectedCuration) {
      const baseFilter = getCurationFilter(selectedCuration);
      result = result.filter(baseFilter);

      // If AI keywords exist, refine the results
      if (aiKeywords.length > 0) {
        result = result.filter(p => {
          const content = `${p.title} ${p.category} ${p.description}`.toLowerCase();
          return aiKeywords.some(keyword => content.includes(keyword.toLowerCase()));
        });
      }
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    
    return result;
  }, [products, searchQuery, selectedCuration, aiKeywords]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setAiKeywords([]);
    if (query.trim()) {
      setAiLoading(true);
      const result = await geminiService.searchWithGrounding(query);
      setAiInsights(result);
      setAiLoading(false);
    } else {
      setAiInsights(null);
    }
  };

  const handleCurationSelect = (id: CurationType) => {
    setSelectedCuration(id);
    setAiKeywords([]);
    if (id) {
        setSearchQuery('');
        setAiInsights(null);
    }
  };

  const handleAIRecipeResult = (keywords: string[]) => {
    setAiKeywords(keywords);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeCurationLabel = CURATION_OPTIONS.find(c => c.id === selectedCuration)?.title;

  return (
    <div className="min-h-screen bg-[#eaeded] pb-20">
      <Navbar 
        onSearch={handleSearch} 
        cartCount={cartCount} 
        onOpenCart={() => setIsCartOpen(true)} 
        currentUser={currentUser}
        onLogin={setCurrentUser}
        onLogout={() => setCurrentUser(null)}
      />

      <main className="mx-auto max-w-[1500px] px-4 md:px-8">
        {!searchQuery && <Hero />}

        <div className={`transition-all duration-300 ${!searchQuery ? '-mt-24 md:-mt-48 lg:-mt-64 relative z-30' : 'pt-8'}`}>
          
          {!searchQuery && (
            <BudgetCuration 
                selectedCuration={selectedCuration} 
                onSelect={handleCurationSelect} 
                onAIRecipeResult={handleAIRecipeResult}
                onAddToCart={addToCart}
                onRemoveFromCart={removeFromCart}
                currentCart={cart}
                currentUser={currentUser}
            />
          )}

          {searchQuery && (
             <AISearchSection insights={aiInsights} loading={aiLoading} />
          )}

          {(searchQuery || selectedCuration) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
              <h3 className="text-lg text-gray-700">
                {searchQuery ? (
                  <span>Showing results for "<span className="font-bold">{searchQuery}</span>"</span>
                ) : (
                  <span>Browsing <span className="font-bold text-orange-700">{activeCurationLabel}</span></span>
                )}
              </h3>
              {aiKeywords.length > 0 && (
                <div className="bg-orange-100 text-orange-800 text-[10px] uppercase font-black px-2 py-1 rounded-full border border-orange-200 animate-pulse">
                  AI-Refined Storefront
                </div>
              )}
              <span className="text-sm text-gray-500">({filteredProducts.length} items found)</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={addToCart}
                onViewDetails={setSelectedProduct}
              />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-20 bg-white rounded-lg shadow-sm border border-gray-200">
              <i className="fa-solid fa-magnifying-glass text-4xl text-gray-200 mb-4"></i>
              <h3 className="text-xl font-bold mb-2 text-gray-800">No matching items found</h3>
              <p className="text-gray-500 mb-6">Try checking your spelling or clearing the AI filters.</p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedCuration(null); setAiKeywords([]); }}
                className="text-blue-600 font-bold hover:underline"
              >
                Show all products
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20">
        <div className="bg-[#37475a] text-white text-center py-4 cursor-pointer hover:bg-[#485769]" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
          Back to top
        </div>
        <div className="amazon-light-blue text-white py-10 px-4">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-2">
              <h4 className="font-bold mb-4">Get to Know Us</h4>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Careers</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Blog</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">About Vibe Shopper</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold mb-4">Make Money with Us</h4>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Sell on Vibe Shopper</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Supply to Vibe Shopper</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Become an Affiliate</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold mb-4">Payment Products</h4>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Vibe Rewards Card</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Shop with Points</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Reload Your Balance</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold mb-4">Let Us Help You</h4>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Your Account</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Your Orders</p>
              <p className="text-sm text-gray-300 cursor-pointer hover:underline">Help Center</p>
            </div>
          </div>
        </div>
        <div className="amazon-blue text-white py-8 border-t border-gray-700 text-center">
           <div className="flex justify-center items-baseline mb-4">
            <span className="text-xl font-bold">Vibe</span>
            <span className="text-yellow-500 font-bold ml-1">shopper</span>
          </div>
          <p className="text-xs text-gray-400">© 2024, VibeShopper.com, Inc. or its affiliates. Built with Gemini AI.</p>
        </div>
      </footer>

      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart}
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
      />

      <ProductModal 
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />
    </div>
  );
};

export default App;
