// Fix: Create the content for `services/geminiService.ts` to implement Gemini API calls for live transcription and data extraction.
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { FormData } from '../types';
import { INITIAL_FORM_DATA, SCHOOL_APPLICATION_TEMPLATE } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Creates and connects to a Gemini Live session for real-time transcription.
 * @param onTranscriptionUpdate Callback function to handle incoming transcription text.
 * @param onError Callback function to handle session errors.
 * @returns A promise that resolves to the live session object.
 */
export function createTranscriptionSession(
  onTranscriptionUpdate: (text: string) => void,
  onError: (error: Error) => void
) {
  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => {
        console.log('Gemini session opened.');
      },
      onmessage: (message: LiveServerMessage) => {
        if (message.serverContent?.inputTranscription) {
          const text = message.serverContent.inputTranscription.text;
          if (text) {
            onTranscriptionUpdate(text);
          }
        }
      },
      onerror: (e: ErrorEvent) => {
        console.error('Gemini session error:', e);
        onError(new Error(e.message || 'An unknown session error occurred.'));
      },
      onclose: () => {
        console.log('Gemini session closed.');
      },
    },
    config: {
      // Live API requires Modality.AUDIO, even if we only need transcription.
      responseModalities: [Modality.AUDIO],
      // Enable transcription for the user's audio input.
      inputAudioTranscription: {},
    },
  });
  return sessionPromise;
}

/**
 * Extracts structured data from a full transcription using the Gemini API.
 * @param transcription The complete text transcribed from the user's speech.
 * @returns A promise that resolves to the populated FormData object, or null if extraction fails.
 */
export async function extractDataFromTranscription(transcription: string): Promise<FormData | null> {
  // Dynamically build the response schema from the application template constants.
  const properties = SCHOOL_APPLICATION_TEMPLATE.reduce((acc, field) => {
    acc[field.id] = {
      type: Type.STRING,
      description: field.description,
    };
    return acc;
  }, {} as { [key in keyof FormData]: { type: Type, description: string } });

  const responseSchema = {
    type: Type.OBJECT,
    properties,
  };

  const prompt = `**CRITICAL INSTRUCTION: You MUST transliterate all extracted information into English (Latin script) before generating the final JSON. Do not include any Hindi, Telugu, or other non-Latin characters in the output.**

You are a specialized AI assistant for filling out forms from conversational, multi-lingual audio transcriptions (English, Hindi, Telugu). Your task is to analyze the provided text, extract the relevant details for each form field, and transliterate them into English.

**Example:**
- If the transcription says "ఫస్ట్ నేమ్ సిద్ధార్థ్, లాస్ట్ నేమ్ గంగ", the output must be \`{"firstName": "Siddharth", "lastName": "Ganga"}\`.
- If the transcription says "एड्रेस श्रीनिवास नगर", the output for the address field must be \`{"addressLine1": "Srinivas Nagar"}\`.

Analyze the following transcription and return a JSON object that strictly follows the provided schema. If a field is not mentioned, use an empty string for its value.

Transcription:
---
${transcription}
---
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro', // Using Pro for better understanding of complex, multi-lingual instructions
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) {
      console.error("Gemini API returned an empty response for data extraction.");
      return null;
    }

    const jsonData = JSON.parse(text);

    // Create a new form data object, ensuring all fields from the initial template are present.
    const newFormData: FormData = { ...INITIAL_FORM_DATA };
    for (const key in newFormData) {
        if (jsonData[key] !== undefined && typeof jsonData[key] === 'string') {
            newFormData[key as keyof FormData] = jsonData[key];
        }
    }
    
    return newFormData;

  } catch (error) {
    console.error("Error extracting data from transcription:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to process the transcription with AI: ${error.message}`);
    }
    throw new Error("An unknown error occurred during data extraction.");
  }
}