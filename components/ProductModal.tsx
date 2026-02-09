
import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { geminiService } from '../services/geminiService';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onAddToCart }) => {
  const [aiSummary, setAiSummary] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if (product) {
      setLoadingAi(true);
      geminiService.generateProductSummary(product.title, product.description)
        .then(summary => setAiSummary(summary))
        .finally(() => setLoadingAi(false));
    } else {
      setAiSummary("");
    }
  }, [product]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-5xl max-h-[95vh] md:max-h-[90vh] overflow-hidden rounded-lg shadow-2xl animate-fade-in flex flex-col md:flex-row">
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-3 right-3 z-10 bg-white/80 rounded-full w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black shadow-md border border-gray-100">
          <i className="fa-solid fa-xmark text-xl"></i>
        </button>

        {/* Image Section */}
        <div className="w-full md:w-5/12 lg:w-1/2 flex items-center justify-center bg-gray-50 p-6 sm:p-10 shrink-0">
          <img src={product.image} alt={product.title} className="max-h-[300px] md:max-h-[450px] object-contain drop-shadow-lg" />
        </div>

        {/* Content Section */}
        <div className="w-full md:w-7/12 lg:w-1/2 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight mb-2 break-words">
              {product.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-sm font-bold text-cyan-700 hover:underline cursor-pointer">Brand Store</span>
              <span className="text-xs text-gray-300">|</span>
              <div className="flex items-center">
                <div className="flex text-yellow-500 mr-2">
                  {Array.from({ length: 5 }, (_, i) => (
                    <i key={i} className={`fa-solid fa-star text-sm ${i < Math.floor(product.rating.rate) ? 'fill-current' : 'text-gray-200'}`}></i>
                  ))}
                </div>
                <span className="text-sm text-cyan-700 hover:text-orange-700 cursor-pointer">{product.rating.count} ratings</span>
              </div>
            </div>
            
            <div className="border-y border-gray-100 py-3 my-4 flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-gray-500 font-medium">Was: <span className="line-through">${(product.price * 1.2).toFixed(2)}</span></span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-gray-700">Price:</span>
                <span className="text-2xl font-bold text-[#B12704]">${product.price.toFixed(2)}</span>
                <span className="text-xs font-bold text-green-700">Prime & FREE Returns</span>
              </div>
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-100 rounded-xl p-4 mb-6 shadow-sm">
            <h4 className="text-xs font-bold flex items-center gap-2 mb-2 text-yellow-700 uppercase tracking-wide">
              <i className="fa-solid fa-sparkles"></i>
              AI Product Insight
            </h4>
            {loadingAi ? (
              <div className="space-y-2 py-1">
                <div className="h-2 bg-yellow-200/50 rounded-full w-full animate-pulse"></div>
                <div className="h-2 bg-yellow-200/50 rounded-full w-4/5 animate-pulse"></div>
              </div>
            ) : (
              <p className="text-sm italic text-gray-700 leading-relaxed break-words">"{aiSummary}"</p>
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h4 className="font-bold text-sm mb-3 text-gray-900">Product Details:</h4>
            <div className="text-sm text-gray-700 leading-relaxed space-y-2 whitespace-pre-line break-words">
              {product.description}
            </div>
          </div>

          {/* Footer Action */}
          <div className="sticky bottom-0 bg-white border-t border-gray-100 -mx-8 px-8 py-4 mt-auto">
            <button 
              onClick={() => { onAddToCart(product); onClose(); }}
              className="w-full amazon-orange py-3 rounded-full font-bold shadow-sm hover:shadow-md active:transform active:scale-95 transition-all text-sm uppercase tracking-wide"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
