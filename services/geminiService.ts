import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function generateQuestion(
  category: string, 
  number: number, 
  genre?: string, 
  sport?: string, 
  wordToGuess?: string,
  guessDifficulty?: string,
): Promise<string> {
  let prompt;

  switch (category) {
    case 'Guess the Word':
      prompt = `You are a creative assistant for a word-guessing game for partners. The secret word is "${wordToGuess}". The requested hint difficulty is "${guessDifficulty || 'Medium'}". Generate a single, clever, one-line hint for this word based on the requested difficulty. The hint must NOT contain the word itself or any part of it. An 'Easy' hint is very direct. A 'Medium' hint requires some thought. A 'Hard' hint is cryptic or abstract.`;
      break;
    case 'Truth or Dare':
      prompt = `You are a creative assistant for a fun, lighthearted partner game. Generate a single, simple 'truth' question or an easy, fun 'dare'. Randomly choose between truth or dare. The prompt should be inspired by the number ${number}, but do not mention the number. The prompt must be on a single line.`;
      break;
    case 'Do Something':
      prompt = `You are a creative assistant for a partner game. Generate a fun, simple, and quick activity or action for one person to do. The prompt should be inspired by the number ${number}, but do not mention the number. The prompt must be on a single line. Example: "Try to make your partner laugh in 10 seconds without tickling them."`;
      break;
    case 'Sing a Song':
      prompt = `You are a creative assistant for a partner game. The genre is "${genre || 'Pop'}". Randomly generate ONE of the following two types of prompts: 1. A fun, simple prompt to sing a few lines of a song from this genre. 2. A lighthearted trivia question about a famous artist or band from that genre. The prompt must be on a single line.`;
      break;
    case 'Sport':
      prompt = `You are a creative assistant for a fun partner game. The chosen sport is "${sport}". Generate a lighthearted and simple prompt. It could be a fun fact to discuss, a silly challenge, or a simple 'who would you rather' question related to this sport. Avoid deep analysis or serious debate questions. The prompt must be on a single line. Example for Soccer: "If you had to create a goal celebration dance for your partner, what would it look like?"`;
      break;
    default:
      prompt = `You are a creative assistant for a light and fun partner game. The category is "${category}". Generate a simple, sweet, and easy question that helps partners connect in a lighthearted way. Avoid deep, complex, or tough questions. The goal is a "window moment" of simple connection. The question should be inspired by the number ${number}, but do NOT mention the number in the question itself. The question must be on a single line.`;
      break;
  }
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    // Trim and remove potential markdown or unwanted formatting
    let text = response.text.trim();
    if (text.startsWith('"') && text.endsWith('"')) {
      text = text.substring(1, text.length - 1);
    }
    return text;

  } catch (error) {
    console.error("Error generating question with Gemini API:", error);
    return "What is a favorite memory you have that we share?";
  }
}