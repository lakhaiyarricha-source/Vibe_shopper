
import React, { useState, useEffect } from 'react';
import { CURATION_OPTIONS, MOCK_PRODUCTS, MOCK_TRANSACTIONS, BUSINESS_USERS, CATEGORIES } from '../constants';
import { CurationType, Product, CartItem, InventoryAnalysis } from '../types';
import { geminiService } from '../services/geminiService';

interface BudgetCurationProps {
  selectedCuration: CurationType;
  onSelect: (id: CurationType) => void;
  onAIRecipeResult: (keywords: string[]) => void;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (id: string) => void;
  currentCart: CartItem[];
  currentUser: string | null;
}

const BudgetCuration: React.FC<BudgetCurationProps> = ({ 
  selectedCuration, 
  onSelect, 
  onAIRecipeResult, 
  onAddToCart,
  onRemoveFromCart,
  currentCart,
  currentUser
}) => {
  // Common States
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [inventoryImage, setInventoryImage] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);

  // Recipe States
  const [recipeUrl, setRecipeUrl] = useState('');
  
  // Bulk States
  const [budget, setBudget] = useState<string>('50');
  const [period, setPeriod] = useState<string>('Weekly');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Inventory States
  const [inventoryResult, setInventoryResult] = useState<InventoryAnalysis | null>(null);

  const isBusinessUser = currentUser && BUSINESS_USERS.includes(currentUser);

  // Auto-select some categories if browsing history exists
  useEffect(() => {
    if (selectedCuration === 'monthly' && currentUser) {
      const history = MOCK_TRANSACTIONS[currentUser] || [];
      const historicalCats = new Set<string>();
      history.forEach(t => t.items.forEach((item: any) => {
        const prod = MOCK_PRODUCTS.find(p => item.productName.includes(p.title) || p.title.includes(item.productName));
        if (prod) historicalCats.add(prod.category);
      }));
      setSelectedCategories(Array.from(historicalCats));
    }
  }, [selectedCuration, currentUser]);

  const handleRecipeAnalysis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!recipeUrl.trim()) return;
    setIsProcessing(true);
    setAiReport(null);
    setStatusMsg('AI is analyzing video content and ingredients...');
    const result = await geminiService.analyzeRecipeAndInventory(recipeUrl, MOCK_PRODUCTS, currentCart, inventoryImage || undefined);
    setAiReport(result);
    setIsProcessing(false);
    setStatusMsg('');
  };

  const handleBulkAnalysis = async () => {
    setIsProcessing(true);
    setAiReport(null);
    setStatusMsg('Detecting purchase patterns and optimizing budget...');
    const history = currentUser ? (MOCK_TRANSACTIONS[currentUser] || []) : [];
    const result = await geminiService.analyzeBulkShopping(period, Number(budget), history, MOCK_PRODUCTS, selectedCategories, inventoryImage || undefined);
    setAiReport(result);
    setIsProcessing(false);
    setStatusMsg('');
  };

  const handleInventoryTracking = async () => {
    if (!inventoryImage) return;
    setIsProcessing(true);
    setInventoryResult(null);
    setStatusMsg('Calculating stock depletion rates and grocery longevity...');
    const history = currentUser ? (MOCK_TRANSACTIONS[currentUser] || []) : [];
    const result = await geminiService.analyzeInventoryConsumption(inventoryImage, history, MOCK_PRODUCTS);
    setInventoryResult(result);
    setIsProcessing(false);
    setStatusMsg('');
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setInventoryImage((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  };

  const parseAndAddRecommended = () => {
    if (!aiReport) return;
    const lines = aiReport.split('\n');
    // Look for various naming conventions in headers
    const recommendedIdx = lines.findIndex(l => 
      l.includes('Final Shopping List') || 
      l.includes('Missing Ingredients') || 
      l.includes('Recommended Shopping List')
    );
    if (recommendedIdx === -1) return;
    const itemsSection = lines.slice(recommendedIdx + 1, lines.findIndex((l, i) => i > recommendedIdx && l.startsWith('###')));
    let addedCount = 0;
    itemsSection.forEach(line => {
      const match = MOCK_PRODUCTS.find(p => line.toLowerCase().includes(p.title.toLowerCase()));
      if (match) { onAddToCart(match); addedCount++; }
    });
    if (addedCount > 0) alert(`Success: Added ${addedCount} items to cart.`);
  };

  const parseAndRemoveDuplicates = () => {
    if (!aiReport) return;
    const lines = aiReport.split('\n');
    const availableSectionIdx = lines.findIndex(l => l.includes('Already Available') || l.includes('Inventory Insight') || l.includes('Stock Life Forecast'));
    if (availableSectionIdx === -1) return;
    const itemsAvailable = lines.slice(availableSectionIdx + 1, lines.findIndex((l, i) => i > availableSectionIdx && l.startsWith('###')));
    let removedCount = 0;
    itemsAvailable.forEach(line => {
      const match = currentCart.find(item => line.toLowerCase().includes(item.title.toLowerCase()));
      if (match) { onRemoveFromCart(match.id); removedCount++; }
    });
    if (removedCount > 0) alert(`Optimized: Removed ${removedCount} items already in stock.`);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
          {isBusinessUser ? 'Personnel Control Center' : 'AI Grocery Assistant'}
        </h2>
        {selectedCuration && (
          <button 
            onClick={() => { onSelect(null); setAiReport(null); setInventoryImage(null); setInventoryResult(null); }}
            className="text-sm text-blue-600 hover:text-orange-700 font-medium flex items-center gap-1"
          >
            Reset <i className="fa-solid fa-rotate-right"></i>
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {CURATION_OPTIONS.map((curation) => {
          const isActive = selectedCuration === curation.id;
          const isRecipe = curation.id === 'recipes';
          const isBulk = curation.id === 'monthly';
          const isInventory = curation.id === 'inventory';

          return (
            <div key={curation.id} className={`flex flex-col gap-4 ${isActive ? 'md:col-span-4' : ''}`}>
              <div 
                onClick={() => onSelect(curation.id)}
                className={`cursor-pointer transition-all duration-300 rounded-lg border-2 p-4 flex flex-col gap-3 group
                  ${isActive 
                    ? (isInventory ? 'border-slate-800 ring-2 ring-slate-100 bg-slate-900 text-white shadow-xl' : 'border-orange-400 ring-2 ring-orange-100 bg-white shadow-md')
                    : 'border-white bg-white hover:border-gray-200 hover:shadow-md'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-inner shrink-0 ${curation.color}`}>
                    <i className={`fa-solid ${curation.icon}`}></i>
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold text-sm group-hover:text-orange-700 transition-colors ${isActive && isInventory ? 'text-white' : 'text-gray-900'}`}>
                      {curation.title}
                    </h3>
                    <p className={`text-[10px] ${isActive && isInventory ? 'text-slate-400' : 'text-gray-500'}`}>{curation.subtitle}</p>
                  </div>
                </div>
              </div>

              {isActive && (
                <div className={`border-2 rounded-xl overflow-hidden shadow-lg animate-fade-in-up ${isInventory ? 'bg-white border-slate-300' : 'bg-white border-orange-200'}`}>
                   <div className="p-6">
                      {isInventory && (
                        <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                           <div>
                             <h3 className="text-xl font-black text-slate-800 flex items-center gap-2 uppercase tracking-tighter">
                               <i className="fa-solid fa-hourglass-half text-slate-500"></i>
                               Personnel Inventory Analysis
                             </h3>
                             <p className="text-xs text-slate-500">Predicted longevity for your current grocery stock</p>
                           </div>
                           {isBusinessUser && <div className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded border border-blue-100 uppercase">Pro Personnel Access</div>}
                        </div>
                      )}

                      <div className="flex flex-col lg:flex-row gap-8 items-start">
                          <div className="flex-1 w-full">
                            {isRecipe ? (
                              <>
                                <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-3 text-sm">Recipe URL</h4>
                                <input 
                                  type="url" 
                                  placeholder="Paste link..."
                                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-orange-500 outline-none"
                                  value={recipeUrl}
                                  onChange={(e) => setRecipeUrl(e.target.value)}
                                />
                              </>
                            ) : isBulk ? (
                              <div className="space-y-4">
                                <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wide flex items-center gap-2">
                                  <i className="fa-solid fa-sliders text-blue-500"></i> Parameters & History
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-[10px] text-gray-500 mb-1 block">Budget ($)</label>
                                    <input type="number" className="w-full border rounded px-3 py-2 text-sm" value={budget} onChange={(e) => setBudget(e.target.value)} />
                                  </div>
                                  <div>
                                    <label className="text-[10px] text-gray-500 mb-1 block">Period</label>
                                    <select className="w-full border rounded px-3 py-2 text-sm bg-white" value={period} onChange={(e) => setPeriod(e.target.value)}>
                                      <option>Weekly</option><option>Monthly</option>
                                    </select>
                                  </div>
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                                   <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Category Selection (Overrides History)</p>
                                   <div className="flex flex-wrap gap-2">
                                      {CATEGORIES.slice(2).map(cat => (
                                        <label key={cat} className="flex items-center gap-1 bg-white border px-2 py-1 rounded cursor-pointer hover:border-blue-400 transition-colors">
                                          <input type="checkbox" checked={selectedCategories.includes(cat)} onChange={() => toggleCategory(cat)} className="w-3 h-3" />
                                          <span className="text-[10px] font-medium">{cat}</span>
                                        </label>
                                      ))}
                                   </div>
                                </div>
                              </div>
                            ) : isInventory ? (
                              <div className="space-y-4">
                                <h4 className="font-bold text-gray-800 text-sm uppercase">Stock Life Forecast</h4>
                                <p className="text-xs text-gray-600 italic leading-relaxed">
                                  Our AI analyzes your pantry snapshot and predicts the longevity of your items by correlating 
                                  visual data with your historical purchase frequency.
                                </p>
                              </div>
                            ) : null}
                          </div>

                          <div className="flex-1 w-full">
                            <h4 className="font-bold text-gray-800 mb-3 text-sm uppercase">2. Kitchen Snapshot</h4>
                            <div className="relative">
                              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="inv-upload" />
                              <label htmlFor="inv-upload" className={`flex items-center justify-center gap-3 border-2 border-dashed rounded-lg py-4 cursor-pointer transition-all ${inventoryImage ? 'bg-green-50 border-green-200 text-green-700 shadow-inner' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}>
                                <i className={`fa-solid ${inventoryImage ? 'fa-check-circle' : 'fa-camera-retro'} text-xl`}></i>
                                <span className="text-xs font-bold">{inventoryImage ? 'Visual Log Created' : 'Upload Status Photo'}</span>
                              </label>
                            </div>
                          </div>
                      </div>

                      <div className="mt-6">
                        <button 
                          onClick={() => { if (isRecipe) handleRecipeAnalysis(); else if (isBulk) handleBulkAnalysis(); else if (isInventory) handleInventoryTracking(); }}
                          disabled={isProcessing || (isRecipe && !recipeUrl) || (isInventory && !inventoryImage)}
                          className={`w-full py-3 rounded-lg font-bold text-sm shadow transition-all flex items-center justify-center gap-2 ${isInventory ? 'bg-slate-800 text-white hover:bg-slate-900' : isBulk ? 'bg-blue-600 text-white hover:bg-blue-700' : 'amazon-yellow hover:bg-yellow-500'} disabled:opacity-50`}
                        >
                          {isProcessing ? <><i className="fa-solid fa-spinner animate-spin"></i> Processing...</> : <><i className="fa-solid fa-wand-magic-sparkles"></i> {isRecipe ? 'Analyze Recipe' : isBulk ? 'Personalize Shopping List' : 'Calculate Longevity'}</>}
                        </button>
                      </div>

                      {statusMsg && <div className="mt-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-bold border border-blue-100 animate-pulse"><i className="fa-solid fa-microchip"></i> AI CORE: {statusMsg}</div>}
                   </div>

                   {inventoryResult && (
                      <div className="bg-slate-50 border-t border-slate-200 p-6">
                         <div className="flex items-center justify-between mb-6">
                           <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><i className="fa-solid fa-clock"></i> Countdown Report</h3>
                           <span className="text-[10px] text-slate-500 font-bold bg-white px-3 py-1.5 rounded-full border">As of {new Date(inventoryResult.lastUpdated).toLocaleDateString()}</span>
                         </div>
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {Object.entries(inventoryResult.categories).map(([name, data]) => (
                               <div key={name} className="bg-white p-5 rounded-xl border shadow-sm relative overflow-hidden transition-all hover:shadow-md">
                                  <div className={`absolute top-0 left-0 h-1.5 ${data.predictedRestockInDays < 3 ? 'bg-red-500 w-full' : 'bg-emerald-400 w-full'}`}></div>
                                  <div className="flex justify-between items-start mb-3">
                                    <h4 className="font-black text-xs uppercase tracking-widest">{name}</h4>
                                    <span className={`text-[10px] font-black px-2 py-1 rounded shadow-sm border ${data.predictedRestockInDays < 3 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                                      {data.predictedRestockInDays} Days Left
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-xs">
                                     <div className="flex flex-col"><span className="text-[8px] text-slate-400 font-bold uppercase">Estimated Stock</span><span className="font-bold">{data.estimatedQuantity}</span></div>
                                     <div className="flex flex-col text-right"><span className="text-[8px] text-slate-400 font-bold uppercase">Daily Consumption</span><span className="font-bold">{data.averageDailyConsumption}</span></div>
                                  </div>
                                  {data.predictedRestockInDays < 3 && (
                                    <button className="mt-4 w-full bg-slate-900 text-white text-[10px] font-black py-2 rounded hover:bg-slate-800 transition-all uppercase" onClick={() => { const match = MOCK_PRODUCTS.find(p => p.category.toLowerCase() === name.toLowerCase()); if (match) onAddToCart(match); }}>Restock Now</button>
                                  )}
                               </div>
                            ))}
                         </div>
                      </div>
                   )}

                   {aiReport && (
                     <div className="bg-gray-50 border-t border-orange-100 p-6">
                        <div className="prose prose-sm max-w-none text-gray-800">
                          {aiReport.split('\n').map((line, i) => {
                            if (line.startsWith('###')) return <h3 key={i} className="text-lg font-bold text-gray-900 mt-4 mb-2 border-b border-gray-200 pb-1">{line.replace('###', '')}</h3>;
                            if (line.startsWith('-')) return <div key={i} className="flex items-start gap-2 mb-1 pl-1"><i className="fa-solid fa-circle text-[6px] mt-1.5 text-gray-400 shrink-0"></i><p className="m-0 text-gray-700">{line.replace('-', '')}</p></div>;
                            return <p key={i} className="mb-1 text-gray-600">{line}</p>;
                          })}
                        </div>
                        <div className="mt-8 flex flex-col sm:flex-row gap-3">
                          <button onClick={parseAndAddRecommended} className="flex-1 bg-green-600 text-white font-bold py-3 rounded-lg text-xs shadow hover:bg-green-700 flex items-center justify-center gap-2"><i className="fa-solid fa-cart-plus"></i> Add Items to Cart</button>
                          <button onClick={parseAndRemoveDuplicates} className="flex-1 bg-white border text-gray-700 font-bold py-3 rounded-lg text-xs shadow-sm hover:bg-gray-50 flex items-center justify-center gap-2"><i className="fa-solid fa-piggy-bank text-orange-500"></i> Optimize (Remove Dupes)</button>
                        </div>
                     </div>
                   )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetCuration;
