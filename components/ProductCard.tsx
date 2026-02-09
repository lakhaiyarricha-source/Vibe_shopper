
import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onViewDetails }) => {
  const renderStars = (rate: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i key={i} className={`fa-solid fa-star text-xs ${i < Math.floor(rate) ? 'text-yellow-500' : 'text-gray-300'}`}></i>
    ));
  };

  return (
    <div className="bg-white p-4 flex flex-col h-full shadow-sm hover:shadow-lg transition-shadow duration-200 rounded overflow-hidden group">
      <div 
        className="flex-1 cursor-pointer mb-3 flex items-center justify-center bg-gray-50 rounded h-48 p-2 overflow-hidden"
        onClick={() => onViewDetails(product)}
      >
        <img 
          src={product.image} 
          alt={product.title} 
          className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <h3 
        className="text-sm font-medium line-clamp-2 cursor-pointer hover:text-orange-700 mb-1.5 h-10 overflow-hidden leading-tight"
        onClick={() => onViewDetails(product)}
        title={product.title}
      >
        {product.title}
      </h3>
      <div className="flex items-center gap-1.5 mb-2 whitespace-nowrap overflow-hidden">
        <div className="flex shrink-0">{renderStars(product.rating.rate)}</div>
        <span className="text-xs text-blue-600 hover:text-orange-600 cursor-pointer truncate">
          {product.rating.count}
        </span>
      </div>
      <div className="flex items-start gap-0.5 mb-4 shrink-0 font-sans">
        <span className="text-[10px] mt-1 font-bold">$</span>
        <span className="text-xl font-bold leading-none">{Math.floor(product.price)}</span>
        <span className="text-[10px] mt-1 font-bold">{(product.price % 1).toFixed(2).split('.')[1]}</span>
      </div>
      <button 
        onClick={() => onAddToCart(product)}
        className="w-full amazon-orange py-2 rounded-full text-sm font-medium hover:bg-yellow-500 transition-colors shadow-sm active:scale-95 transform"
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;
