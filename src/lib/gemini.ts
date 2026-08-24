import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./env";

const genAI = env.gemini.apiKey
  ? new GoogleGenerativeAI(env.gemini.apiKey)
  : null;

export interface ParsedSearch {
  query_type: "similar_movies" | "genre_mood_search" | "natural_language";
  filters: {
    genres?: string[];
    moods?: string[];
    max_runtime?: number;
    min_release_year?: number;
    max_release_year?: number;
    languages?: string[];
    keywords?: string[];
  };
  similar_to_titles?: string[];
  explanation: string;
}

export async function parseSearchQuery(query: string): Promise<ParsedSearch> {
  const fallbackResponse: ParsedSearch = {
    query_type: "natural_language",
    filters: { keywords: [query] },
    explanation: `Searching for "${query}"`,
  };

  if (!genAI) {
    return fallbackResponse;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const systemPrompt = `You are the DRecom AI Movie Assistant. Your job is to parse a user's natural language search query into structured JSON filters.
Available genres: Action, Adventure, Animation, Comedy, Crime, Documentary, Drama, Family, Fantasy, History, Horror, Music, Mystery, Romance, Science Fiction, Thriller, War, Western.
Available moods: Mind Blowing, Emotional, Feel Good, Romantic, Motivational, Dark, Suspenseful, Intense, Thought Provoking, Funny.
Available situations: Date Night, Family Night, Weekend Watching, Friends Gathering, Solo Watching, Late Night Movies.

Format your response exactly as this JSON structure:
{
  "query_type": "similar_movies" | "genre_mood_search" | "natural_language",
  "filters": {
    "genres": ["GenreName"],
    "moods": ["MoodName"],
    "max_runtime": 120, // in minutes (integer)
    "min_release_year": 2010, // integer
    "max_release_year": 2026, // integer
    "languages": ["en", "hi", "ko", "ja", "es", "fr"], // standard iso codes
    "keywords": ["keyword1"]
  },
  "similar_to_titles": ["Movie Title"], // filled only if user asks for movies like/similar to another movie
  "explanation": "A short, friendly sentence explaining what you understood (e.g. 'Finding suspenseful Korean thrillers under 2 hours.')"
}`;

    const prompt = `${systemPrompt}\n\nUser Query: "${query}"`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    if (!text) return fallbackResponse;
    return JSON.parse(text) as ParsedSearch;
  } catch (err) {
    console.error("[gemini] Error parsing search query:", err);
    return fallbackResponse;
  }
}

export async function generateWatchTonightReasoning(
  movieTitle: string,
  movieOverview: string,
  answers: {
    mood: string;
    type: string;
    language: string;
    runtime: string;
    group: string;
  }
): Promise<{ matchScore: number; reasoning: string }> {
  const fallback = {
    matchScore: 90,
    reasoning: `This ${answers.type} matches your mood for something ${answers.mood} in ${answers.language}.`,
  };

  if (!genAI) {
    return fallback;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are a helpful cinematic assistant recommending "${movieTitle}" (Overview: "${movieOverview}").
The user filled a questionnaire with these preferences:
- Mood: ${answers.mood}
- Content type: ${answers.type}
- Preferred language: ${answers.language}
- Runtime preference: ${answers.runtime}
- Viewing situation: ${answers.group}

Please calculate a compatibility score (percentage between 60 and 100) and generate a friendly, concise reasoning (2 sentences max) explaining why this matches their mood and situation. Keep it professional, helpful, and movie-focused.

Output format:
{
  "matchScore": 95,
  "reasoning": "This is a great match because..."
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    if (!text) return fallback;
    return JSON.parse(text) as { matchScore: number; reasoning: string };
  } catch (err) {
    console.error("[gemini] Error generating recommendation reasoning:", err);
    return fallback;
  }
}
