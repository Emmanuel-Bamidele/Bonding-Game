import type { SerializableState } from '../types';

/**
 * Serializes the game state into a Base64 string.
 * This version handles Unicode characters correctly.
 * @param state The complete game state object.
 * @returns A Base64 encoded string representing the game state.
 */
export function serializeState(state: SerializableState): string {
  try {
    const jsonString = JSON.stringify(state);
    // first we use encodeURIComponent to get percent-encoded UTF-8,
    // then we convert the percent encodings into raw bytes which
    // can be fed into btoa.
    const encoded = btoa(encodeURIComponent(jsonString).replace(/%([0-9A-F]{2})/g,
        (match, p1) => String.fromCharCode(parseInt(p1, 16))));
    return encoded;
  } catch (e) {
    console.error("Failed to serialize state:", e);
    return '';
  }
}

/**
 * Deserializes a Base64 string back into a game state object.
 * This version handles Unicode characters correctly.
 * @param encodedState The Base64 encoded string.
 * @returns The deserialized game state object, or null if parsing fails.
 */
export function deserializeState(encodedState: string): SerializableState | null {
  try {
    // Going backwards: from bytestream, to percent-encoding, to original string.
    const decoded = decodeURIComponent(atob(encodedState).split('').map(c => 
        '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
    
    const state = JSON.parse(decoded) as SerializableState;
    
    // Basic validation to ensure it's a valid state object
    if (state && typeof state.settings === 'object' && Array.isArray(state.drawnNumbers)) {
      return state;
    }
    return null;
  } catch (e) {
    console.error("Failed to deserialize state:", e);
    return null;
  }
}