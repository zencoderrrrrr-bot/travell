import "dotenv/config";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released August 7, 2024. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

try {
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    console.log("✅ OpenAI API configured successfully");
  } else {
    console.warn("⚠️ OpenAI API key not found in environment variables. AI features will use sample data.");
  }
} catch (error) {
  console.error("❌ Error initializing OpenAI:", error instanceof Error ? error.message : error);
  openai = null;
}

export async function generateItineraryRecommendations(tripData: {
  name: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  budget: string;
}) {
  if (!openai) {
    return JSON.stringify({
      itinerary: [
        { day: 1, activities: ["Visit local landmarks", "Try local cuisine", "Explore city center"] },
        { day: 2, activities: ["Museum visit", "Shopping", "Local cultural experience"] }
      ],
      message: "OpenAI API key not configured. Using sample recommendations."
    });
  }

  const days = Math.ceil((new Date(tripData.endDate).getTime() - new Date(tripData.startDate).getTime()) / (1000 * 60 * 60 * 24));

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a travel planning expert. Generate detailed day-by-day itineraries in JSON format with activities for each day. Response must be valid JSON with this structure: { "itinerary": [{ "day": 1, "activities": ["activity 1", "activity 2", ...] }] }`,
      },
      {
        role: "user",
        content: `Create a ${days}-day itinerary for ${tripData.destination}. Budget: ₹${tripData.budget}. Trip: ${tripData.name}. Include popular attractions, local experiences, and dining suggestions.`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content;
}

export async function generateBudgetTips(tripData: {
  destination: string;
  budget: string;
}) {
  if (!openai) {
    return JSON.stringify({
      tips: [
        "Book accommodations in advance for better rates",
        "Use public transportation instead of taxis",
        "Eat at local restaurants rather than tourist areas",
        "Look for free walking tours and attractions",
        "Consider traveling during off-peak seasons"
      ],
      message: "OpenAI API key not configured. Using sample budget tips."
    });
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a budget travel expert. Provide money-saving tips in JSON format. Response must be valid JSON with this structure: { "tips": ["tip 1", "tip 2", ...] }`,
      },
      {
        role: "user",
        content: `Provide 5-7 budget optimization tips for a trip to ${tripData.destination} with a budget of ₹${tripData.budget}. Include tips on accommodation, food, transport, and activities.`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 1024,
  });

  return response.choices[0].message.content;
}

export async function generateActivitySuggestions(tripData: {
  destination: string;
  budget: string;
}) {
  if (!openai) {
    return JSON.stringify({
      suggestions: [
        { name: "City Walking Tour", description: "Explore the main attractions on foot", estimatedCost: "20" },
        { name: "Local Museum Visit", description: "Learn about local history and culture", estimatedCost: "15" },
        { name: "Food Market Tour", description: "Taste local cuisine and specialties", estimatedCost: "30" },
        { name: "Scenic Viewpoint", description: "Visit the best viewpoint in the city", estimatedCost: "10" }
      ],
      message: "OpenAI API key not configured. Using sample activity suggestions."
    });
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a local activities expert. Suggest activities in JSON format. Response must be valid JSON with this structure: { "suggestions": [{ "name": "activity name", "description": "description", "estimatedCost": "50" }] }`,
      },
      {
        role: "user",
        content: `Suggest 6-8 must-do activities and experiences in ${tripData.destination}. Budget: ₹${tripData.budget}. Include name, description, and estimated cost for each.`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content;
}

export async function chatbotResponse(userMessage: string, context?: {
  userName?: string;
  tripData?: any;
}) {
  if (!openai) {
    return `Hello${context?.userName ? ` ${context.userName}` : ""}! I'm your travel assistant. I'd love to help you with your trip planning, but I need an OpenAI API key to provide personalized responses. You can still use all other features of the app like creating trips, managing expenses, and collaborating with friends!`;
  }

  const systemMessage = `You are a helpful travel assistant chatbot for TripSplit, an AI-powered tourist management app. Help users plan trips, manage budgets, split expenses, and answer travel-related questions. Be friendly, concise, and informative.${
    context?.userName ? ` You are talking to ${context.userName}.` : ""
  }${
    context?.tripData ? ` They are planning a trip to ${context.tripData.destination}.` : ""
  }`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: systemMessage,
      },
      {
        role: "user",
        content: userMessage,
      },
    ],
    max_completion_tokens: 512,
  });

  return response.choices[0].message.content;
}
