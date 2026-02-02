/**
 * QuoteService - Fetches motivational quotes with timeout handling
 */
const QUOTE_API_URL = 'https://api.quotable.io/random';
const FALLBACK_QUOTES = [
  { content: "Take a break, you've earned it!", author: "Focus Flow" },
  { content: "Rest is not idleness, and to lie sometimes on the grass under trees on a summer's day, listening to the murmur of the water, or watching the clouds float across the sky, is by no means a waste of time.", author: "John Lubbock" },
  { content: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
  { content: "Take care of your body. It's the only place you have to live.", author: "Jim Rohn" },
  { content: "The time to relax is when you don't have time for it.", author: "Sydney J. Harris" }
];

export class QuoteService {
  static async fetchQuote(timeout = 3000) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(QUOTE_API_URL, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error('Failed to fetch quote');
      }

      const data = await response.json();
      return {
        content: data.content,
        author: data.author
      };
    } catch (error) {
      // Return random fallback quote
      const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
      return FALLBACK_QUOTES[randomIndex];
    }
  }
}
