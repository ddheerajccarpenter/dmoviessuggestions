import "server-only";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./env";

let cachedApiKey = "";
let cachedClient: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI | null {
  const apiKey = env.gemini.apiKey;
  if (!apiKey) return null;
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenerativeAI(apiKey);
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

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

  const genAI = getGenAI();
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
    "max_runtime": 120,
    "min_release_year": 2010,
    "max_release_year": 2026,
    "languages": ["en", "hi", "ko", "ja", "es", "fr"],
    "keywords": ["keyword1"]
  },
  "similar_to_titles": ["Movie Title"],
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

export interface WatchTonightAnswers {
  mood: string;
  type: string;
  language: string;
  runtime: string;
  group: string;
}

export async function generateWatchTonightBatchReasoning(
  candidates: { id: number; title: string; overview: string }[],
  answers: WatchTonightAnswers
): Promise<Map<number, { matchScore: number; reasoning: string }>> {
  const resultMap = new Map<number, { matchScore: number; reasoning: string }>();

  const makeFallback = (idx: number) => ({
    matchScore: Math.max(78, 92 - idx * 4),
    reasoning: `This ${answers.type.toLowerCase()} fits your ${answers.mood.toLowerCase()} mood for ${answers.group.toLowerCase()}.`,
  });

  candidates.forEach((c, idx) => resultMap.set(c.id, makeFallback(idx)));

  const genAI = getGenAI();
  if (!genAI || candidates.length === 0) {
    return resultMap;
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const listText = candidates
      .map(
        (c) =>
          `- id: ${c.id}, title: "${c.title}", overview: "${c.overview.slice(0, 240)}"`
      )
      .join("\n");

    const prompt = `You are a cinematic assistant evaluating ${candidates.length} titles for a viewer with these preferences:
- Mood: ${answers.mood}
- Format: ${answers.type}
- Language: ${answers.language === "intl" ? "International" : answers.language}
- Runtime: ${answers.runtime}
- Viewing situation: ${answers.group}

Titles:
${listText}

Return a JSON array with one entry per title:
[
  { "id": 123, "matchScore": 94, "reasoning": "Concise 1-2 sentence explanation." }
]
Scores must be integers between 65 and 99.`;

    const res = await model.generateContent(prompt);
    const text = res.response.text();
    if (!text) return resultMap;

    const parsed = JSON.parse(text) as Array<{
      id: number;
      matchScore: number;
      reasoning: string;
    }>;

    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (typeof item?.id === "number" && typeof item?.reasoning === "string") {
          const score = Number.isFinite(item.matchScore)
            ? Math.min(99, Math.max(60, Math.round(item.matchScore)))
            : 88;
          resultMap.set(item.id, { matchScore: score, reasoning: item.reasoning });
        }
      }
    }
  } catch (err) {
    console.error("[gemini] Error generating batch reasoning:", err);
  }

  return resultMap;
}
