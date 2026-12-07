import { ParsedReceipt } from './receiptParser';

const GEMINI_STORAGE_KEY = 'billsplit_gemini_api_key';

export function getStoredGeminiKey(): string {
  return localStorage.getItem(GEMINI_STORAGE_KEY) || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
}

export function saveStoredGeminiKey(key: string) {
  localStorage.setItem(GEMINI_STORAGE_KEY, key.trim());
}

/**
 * Discovers available models for this specific API key to avoid 404 / model not found errors.
 */
async function getCandidateEndpoints(apiKey: string): Promise<string[]> {
  const endpoints: string[] = [];

  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (listRes.ok) {
      const data = await listRes.json();
      const models: { name: string; supportedGenerationMethods?: string[] }[] = data.models || [];
      
      const contentModels = models.filter(m => 
        m.supportedGenerationMethods?.includes('generateContent')
      );

      // Sort models by preference (flash models first for fast receipt vision)
      const sorted = contentModels.sort((a, b) => {
        const score = (name: string) => {
          if (name.includes('gemini-2.0-flash')) return 100;
          if (name.includes('gemini-1.5-flash-latest')) return 90;
          if (name.includes('gemini-1.5-flash')) return 80;
          if (name.includes('gemini-2.5-flash')) return 75;
          if (name.includes('gemini-1.5-pro')) return 60;
          return 10;
        };
        return score(b.name) - score(a.name);
      });

      for (const m of sorted) {
        const cleanName = m.name.replace(/^models\//, '');
        endpoints.push(`https://generativelanguage.googleapis.com/v1beta/models/${cleanName}:generateContent?key=${apiKey}`);
      }
    }
  } catch (e) {
    console.warn('Could not query ListModels, using fallback candidate list:', e);
  }

  // Fallback candidate list if listModels fails or is empty
  const defaultCandidates = [
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${apiKey}`,
  ];

  for (const c of defaultCandidates) {
    if (!endpoints.includes(c)) {
      endpoints.push(c);
    }
  }

  return endpoints;
}

/**
 * Calls Google Gemini Vision API to intelligently parse complex or handwritten receipts
 */
export async function parseReceiptWithGemini(
  base64Image: string,
  apiKey: string
): Promise<ParsedReceipt> {
  const cleanBase64 = base64Image.replace(/^data:image\/[a-z]+;base64,/, '');
  const mimeMatch = base64Image.match(/^data:(image\/[a-z]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

  const prompt = `You are an expert receipt and bill analyzer.
Examine this receipt image carefully. Extract all individual line items, their prices, merchant name, subtotal, taxes/GST, tips/service charge, and final total.

Return ONLY a valid JSON object matching this exact schema (no markdown, no backticks):
{
  "merchantName": "Store or Restaurant Name",
  "date": "YYYY-MM-DD",
  "subtotal": 0.00,
  "tax": 0.00,
  "tip": 0.00,
  "total": 0.00,
  "items": [
    {
      "id": "item_1",
      "title": "Item Name",
      "price": 0.00
    }
  ]
}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: cleanBase64
            }
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      response_mime_type: "application/json"
    }
  };

  const endpoints = await getCandidateEndpoints(apiKey);
  let lastError: any = null;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        const result = await response.json();
        const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (rawText) {
          const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanJson);

          return {
            merchantName: parsed.merchantName || 'Scanned Store',
            date: parsed.date || new Date().toISOString().split('T')[0],
            subtotal: Number(parsed.subtotal) || 0,
            tax: Number(parsed.tax) || 0,
            tip: Number(parsed.tip) || 0,
            total: Number(parsed.total) || 0,
            items: (parsed.items || []).map((it: any, index: number) => ({
              id: `gemini_item_${index + 1}`,
              title: it.title || `Item ${index + 1}`,
              price: Number(it.price) || 0,
              assignedMemberIds: []
            })),
            rawText
          };
        }
      } else {
        const errJson = await response.json().catch(() => ({}));
        lastError = errJson.error?.message || `Endpoint ${endpoint} returned status ${response.status}`;
        // If 404 / model not supported, continue trying next endpoint
        continue;
      }
    } catch (e: any) {
      lastError = e.message;
      continue;
    }
  }

  throw new Error(lastError || 'Gemini Vision could not process the receipt with available models.');
}
