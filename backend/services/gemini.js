/**
 * Gemini AI service — calls Google's Generative Language REST API.
 * Uses the AI_API key from the .env file.
 *
 * Features:
 *  - Configurable maxOutputTokens, temperature, and JSON mode
 *  - Automatic retry on 429 Rate-Limit errors (reads retryDelay from response)
 */

const GEMINI_API_URL =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Parse retry delay seconds from a Gemini 429 error body.
 * Returns milliseconds to wait, or a default of 10 000 ms if not found.
 */
function parseRetryDelay(errorBody) {
    try {
        const parsed = typeof errorBody === 'string' ? JSON.parse(errorBody) : errorBody;
        const retryDelay = parsed?.error?.details?.find(d => d.retryDelay)?.retryDelay;
        if (retryDelay) {
            // retryDelay looks like "38s" or "38.581s"
            const seconds = parseFloat(retryDelay.replace('s', ''));
            if (!isNaN(seconds)) return Math.ceil(seconds) * 1000;
        }
    } catch { /* ignore parse errors */ }
    return 15_000; // safe default: 15 s
}

/**
 * Send a prompt to Gemini and return the raw text response.
 * Automatically retries once on a 429 error, waiting the duration the API requests.
 *
 * @param {string} prompt
 * @param {object} [options]
 * @param {number} [options.maxOutputTokens=2048]
 * @param {number} [options.temperature=0.4]
 * @param {boolean} [options.jsonMode=false]  – sets responseMimeType to application/json
 * @param {number} [options.maxRetries=1]
 * @returns {Promise<string>}
 */
export async function askGemini(
    prompt,
    { maxOutputTokens = 2048, temperature = 0.4, jsonMode = false, maxRetries = 1 } = {}
) {
    const apiKey = process.env.AI_API;
    if (!apiKey) throw new Error('AI_API key is missing from environment variables.');

    const body = JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            temperature,
            maxOutputTokens,
            ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
    });

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
        });

        if (response.ok) {
            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw new Error('Gemini returned an empty response.');
            return text.trim();
        }

        const errText = await response.text();

        // On 429 and if we still have retries, wait then retry
        if (response.status === 429 && attempt < maxRetries) {
            const waitMs = parseRetryDelay(errText);
            console.warn(`[Gemini] Rate limited (429). Retrying in ${waitMs / 1000}s… (attempt ${attempt + 1}/${maxRetries})`);
            await sleep(waitMs);
            continue;
        }

        throw new Error(`Gemini API error (${response.status}): ${errText}`);
    }
}
