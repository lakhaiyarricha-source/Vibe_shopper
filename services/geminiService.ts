
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse, Product, CartItem, InventoryAnalysis } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  /**
   * Complex analysis combining Video, Inventory, Catalog and Cart.
   */
  async analyzeRecipeAndInventory(
    videoUrl: string, 
    catalog: Product[], 
    currentCart: CartItem[], 
    base64Inventory?: string
  ): Promise<string> {
    try {
      const freshPrompt = `
        IMPORTANT: This is a NEW analysis. Analyze ONLY the provided video URL: ${videoUrl}.
        
        You are an intelligent AI grocery assistant.
        1) Identify ingredients from the video.
        2) Match with catalog: ${JSON.stringify(catalog.map(p => ({ id: p.id, title: p.title, price: p.price })))}
        3) Consider inventory image if provided.
        4) Compare with current cart: ${JSON.stringify(currentCart.map(c => ({ title: c.title, qty: c.quantity })))}

        Response format (Markdown):
        ### Your ingredients from video are here:
        - [Ingredient name]

        ### Already Available (from your inventory):
        - [Ingredient] | [Reason]

        ### Missing Ingredients to Buy:
        - [Catalog Product Title] | $[Price] | [Reason]

        **Ask the user:**
        - "Would you like me to add the missing ingredients to your cart?"
      `;

      const parts: any[] = [{ text: freshPrompt }];
      if (base64Inventory) parts.push({ inlineData: { data: base64Inventory, mimeType: "image/jpeg" } });

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts }],
        config: { tools: [{ googleSearch: {} }] }
      });

      return response.text || "Could not complete analysis.";
    } catch (error) {
      return "Error analyzing recipe.";
    }
  }

  /**
   * Refined Bulk Shopping AI Analysis (Pattern & History Aware)
   */
  async analyzeBulkShopping(
    period: string,
    budget: number,
    history: any[],
    catalog: Product[],
    selectedCategories: string[],
    base64Inventory?: string
  ): Promise<string> {
    try {
      const prompt = `
        You are an AI grocery planning assistant. 
        IMPORTANT: Do NOT generate a generic shopping list. You MUST analyze the user's past purchase history to detect patterns.
        
        Input Data:
        1) Shopping period: ${period}
        2) Budget: $${budget}
        3) Past purchase history: ${JSON.stringify(history)}
        4) Product catalog: ${JSON.stringify(catalog.map(p => ({ title: p.title, price: p.price, category: p.category })))}
        5) Categories selected by user: ${JSON.stringify(selectedCategories)}

        Your tasks:
        STEP 1: Analyze past history to identify frequently purchased categories, repeat products, and frequency.
        STEP 2: Prioritize categories (History-based + User-selected overrides).
        STEP 3: Build a category checklist (Mark as Frequently Purchased, Occasionally Purchased, or Newly Selected).
        STEP 4: Generate a shopping list ONLY from specified categories fitting within budget. Adjust quantities and skip low-priority items.
        STEP 5: If pantry image provided, estimate remaining stock and reduce quantities accordingly.

        Response format (STRICT Markdown):
        ### Purchase Pattern Summary:
        - Category | Frequency | Reason

        ### Selected Categories:
        - Category | Source (History / User-selected)

        ### Final Shopping List:
        - Product | Quantity | Price | Category | Reason

        ### Budget Summary:
        - Budget: $${budget} | Estimated Spend: [Total] | Savings: [Remaining]

        **Ask the user:**
        - "Would you like to add these items to your cart?"
        - "Would you like to remove or adjust any category?"
      `;

      const parts: any[] = [{ text: prompt }];
      if (base64Inventory) parts.push({ inlineData: { data: base64Inventory, mimeType: "image/jpeg" } });

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts }],
      });

      return response.text || "Analysis failed.";
    } catch (error) {
      return "Failed to generate personalized shopping plan.";
    }
  }

  /**
   * Refined Personnel Inventory Analysis (Longevity & Consumption Aware)
   */
  async analyzeInventoryConsumption(
    base64Inventory: string,
    history: any[],
    catalog: Product[]
  ): Promise<InventoryAnalysis | null> {
    try {
      const prompt = `
        You are an AI inventory and consumption analysis assistant.
        You are given:
        1) An image of current inventory.
        2) Past purchase history: ${JSON.stringify(history)}.
        3) Product catalog: ${JSON.stringify(catalog.map(p => ({ title: p.title, category: p.category })))}.
        
        Tasks:
        STEP 1: Identify grocery items visible in the image.
        STEP 2: Estimate remaining quantity conservatively.
        STEP 3: Infer average daily consumption using past purchase frequency and visible stock.
        STEP 4: Calculate estimated days remaining and predicted restock timing per category.
        STEP 5: Compare with recent purchases to adjust estimates.
        STEP 6: Generate structured JSON output.

        Rules:
        - Do NOT hallucinate quantities.
        - Give safe lower-bound estimates if unsure.
        - Use reasoning, not assumptions.

        Response format (STRICT JSON):
        {
          "lastUpdated": "<ISO_DATE>",
          "categories": {
            "<Category Name>": {
              "estimatedQuantity": "<value>",
              "estimatedDaysRemaining": <number>,
              "averageDailyConsumption": "<value>",
              "predictedRestockInDays": <number>
            }
          }
        }
      `;

      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              { inlineData: { data: base64Inventory, mimeType: "image/jpeg" } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lastUpdated: { type: Type.STRING },
              categories: {
                type: Type.OBJECT,
                properties: {
                  // Handled dynamically by the model as map keys
                }
              }
            },
            required: ["lastUpdated", "categories"]
          }
        }
      });

      return JSON.parse(response.text.trim()) as InventoryAnalysis;
    } catch (error) {
      console.error("Inventory Consumption Analysis Error:", error);
      return null;
    }
  }

  async searchWithGrounding(query: string): Promise<AIResponse> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Query: ${query}. Provide latest shopping advice, price trends and availability.`,
        config: { tools: [{ googleSearch: {} }] },
      });
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = chunks.filter((chunk: any) => chunk.web).map((chunk: any) => ({ web: { uri: chunk.web.uri, title: chunk.web.title } }));
      return { text: response.text || "", sources };
    } catch (error) {
      return { text: "Error fetching AI insights." };
    }
  }

  async generateProductSummary(title: string, desc: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Highlight the top selling point for: ${title} in 1 brief sentence.`,
      });
      return response.text || "Highly rated essential.";
    } catch (error) {
      return "Premium selection.";
    }
  }
}

export const geminiService = new GeminiService();
