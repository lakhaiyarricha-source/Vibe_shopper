
import { Product, CurationOption } from './types';

const RAW_DATA = [
    {
        "Category":"Grocery",
        "Product _Sub _Category":"Basmati Rice Premium",
        "Product _Code":1001,
        "Brand":"India Gate",
        "Size":"1 Kg",
        "Price":10.0,
        "Description":"Long grain aromatic rice",
        "Image URL":"https://storage.cloud.google.com/shopingmania/Other/India%20Gate%20rice.jpg"
    },
    {
        "Category":"Grocery",
        "Product _Sub _Category":"Eggs carton of 6 pc",
        "Product _Code":1062,
        "Brand":"Farm Fresh",
        "Size":"6PC",
        "Price":11.0,
        "Description":"Fresh Poultry Eggs",
        "Image URL":"https://storage.cloud.google.com/shopingmania/Other/Eggs%206%20pc.jpg"
    },
    {
        "Category":"Fresh Daily",
        "Product _Sub _Category":"Onions",
        "Product _Code":1083,
        "Brand":"Fresh Harvest",
        "Size":"1kg",
        "Price":5.0,
        "Description":"Crisp red onions",
        "Image URL":"https://storage.cloud.google.com/shopingmania/Fresh/Onion.jpg"
    },
    {
        "Category":"Fresh Daily",
        "Product _Sub _Category":"Green Chillies",
        "Product _Code":1201,
        "Brand":"Garden Fresh",
        "Size":"200g",
        "Price":2.50,
        "Description":"Spicy green chili peppers",
        "Image URL":"https://picsum.photos/seed/greenchili/400/400"
    },
    {
        "Category":"Fresh Daily",
        "Product _Sub _Category":"Fresh Coriander",
        "Product _Code":1202,
        "Brand":"Garden Fresh",
        "Size":"1 bunch",
        "Price":1.99,
        "Description":"Fresh coriander leaves (Cilantro)",
        "Image URL":"https://picsum.photos/seed/coriander/400/400"
    },
    {
        "Category":"Grocery",
        "Product _Sub _Category":"Iodized Salt",
        "Product _Code":1180,
        "Brand":"Morton",
        "Size":"500g",
        "Price":2.50,
        "Description":"Table salt",
        "Image URL":"https://picsum.photos/seed/salt/400/400"
    },
    {
        "Category":"Herbs & Spices",
        "Product _Sub _Category":"Red Chilli Powder",
        "Product _Code":1128,
        "Brand":"SpiceWorld",
        "Size":"50g",
        "Price":12.48,
        "Description":"Fine ground red chili",
        "Image URL":"https://storage.cloud.google.com/shopingmania/Herbs%20%26spices/Spicy%20wonder%20Red%20Chilli%20powder.jpg"
    },
    {
        "Category":"Herbs & Spices",
        "Product _Sub _Category":"Turmeric Powder",
        "Product _Code":1181,
        "Brand":"SpiceWorld",
        "Size":"100g",
        "Price":8.99,
        "Description":"Pure Haldi powder",
        "Image URL":"https://picsum.photos/seed/turmeric/400/400"
    },
    {
        "Category":"Oils",
        "Product _Sub _Category":"Canola Cooking Oil",
        "Product _Code":1113,
        "Brand":"PureHarvest",
        "Size":"1l",
        "Price":18.0,
        "Description":"Premium vegetable cooking oil",
        "Image URL":"https://storage.googleapis.com/shopingmania/Cooking%20oil/Canola%20Oil.jpg"
    },
    {
        "Category":"Oils",
        "Product _Sub _Category":"Sunflower Cooking Oil",
        "Product _Code":1114,
        "Brand":"GoldenDrop",
        "Size":"500ml",
        "Price":12.0,
        "Description":"Pure sunflower oil",
        "Image URL":"https://storage.googleapis.com/shopingmania/Cooking%20oil/Sundrop%20oil%20Goldern%20Harvest.jpg"
    }
];

export const MOCK_PRODUCTS: Product[] = RAW_DATA.map((item: any) => ({
  id: String(item["Product _Code"]),
  title: `${item.Brand || ''} ${item["Product _Sub _Category"]}`.trim(),
  price: item.Price || 0,
  description: item.Description || "No description available.",
  category: (item.Category || "Other").trim(),
  image: item["Image URL"] || "https://picsum.photos/seed/placeholder/400/400",
  rating: { rate: 4.5, count: 120 }
}));

export const CATEGORIES = ["All", "Deals", "Grocery", "Fresh Daily", "Oils", "Herbs & Spices"];
export const UNIQUE_CUSTOMERS = ["Bob", "Jack", "Maria", "Roy", "Sara"];
export const BUSINESS_USERS = ["Business Owner", "Pantry Manager"];

export const MOCK_TRANSACTIONS: Record<string, any[]> = {
  "Bob": [
    { orderId: "ORD001", date: '2024-04-10', items: [{ productName: 'India Gate Basmati Rice', qty: 1, category: 'Grocery' }, { productName: 'Farm Fresh Eggs', qty: 2, category: 'Grocery' }], total: 32 },
    { orderId: "ORD002", date: '2024-04-25', items: [{ productName: 'India Gate Basmati Rice', qty: 1, category: 'Grocery' }, { productName: 'Fresh Harvest Onions', qty: 1, category: 'Fresh Daily' }], total: 15 },
    { orderId: "ORD003", date: '2024-05-10', items: [{ productName: 'Farm Fresh Eggs', qty: 3, category: 'Grocery' }, { productName: 'Morton Iodized Salt', qty: 1, category: 'Grocery' }], total: 35.5 }
  ],
  "Maria": [
    { orderId: "ORD101", date: '2024-05-05', items: [{ productName: 'PureHarvest Canola Oil', qty: 1, category: 'Oils' }, { productName: 'Garden Fresh Coriander', qty: 1, category: 'Fresh Daily' }], total: 20 }
  ],
  "Business Owner": [
    { orderId: "B-ORD01", date: '2024-05-01', items: [{ productName: 'India Gate Basmati Rice', qty: 10, category: 'Grocery' }], total: 100 },
    { orderId: "B-ORD02", date: '2024-05-15', items: [{ productName: 'Farm Fresh Eggs', qty: 20, category: 'Grocery' }], total: 220 }
  ]
};

export const CURATION_OPTIONS: CurationOption[] = [
  { id: 'recipes', title: 'Yummy Recipes', subtitle: 'Video to cart savings', icon: 'fa-utensils', color: 'bg-emerald-50 text-emerald-700' },
  { id: 'monthly', title: 'Monthly Weekly Bulk Shopping', subtitle: 'Optimized planning', icon: 'fa-calendar-check', color: 'bg-blue-50 text-blue-700' },
  { id: 'inventory', title: 'Personnel inventory analysis', subtitle: 'See how many days your grocery will last', icon: 'fa-chart-pie', color: 'bg-slate-800 text-white' },
  { id: 'occasion', title: 'Special Occasion', subtitle: 'Luxury & treats', icon: 'fa-gift', color: 'bg-purple-50 text-purple-700' }
];

export const getCurationFilter = (type: string) => {
  return (product: Product) => {
    const title = product.title.toLowerCase();
    const cat = product.category.toLowerCase();
    if (type === 'recipes') return cat.includes('grocery') || cat.includes('spices') || cat.includes('oils') || cat.includes('fresh');
    if (type === 'monthly' || type === 'inventory') return title.includes('5kg') || title.includes('1l') || cat.includes('essentials') || cat.includes('cleaning') || cat.includes('grocery');
    if (type === 'occasion') return cat.includes('beauty') || cat.includes('health') || title.includes('luxury') || title.includes('meat') || title.includes('fish');
    return true;
  };
};
