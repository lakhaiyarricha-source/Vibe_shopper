
export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface CartItem extends Product {
  quantity: number;
}

export interface AIResponse {
  text: string;
  sources?: { web: { uri: string; title: string } }[];
}

export type CurationType = 'recipes' | 'monthly' | 'occasion' | 'inventory' | null;

export interface CurationOption {
  id: CurationType;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
}

export interface InventoryAnalysis {
  lastUpdated: string;
  categories: {
    [key: string]: {
      estimatedQuantity: string;
      estimatedDaysRemaining: number;
      averageDailyConsumption: string;
      predictedRestockInDays: number;
    };
  };
}
