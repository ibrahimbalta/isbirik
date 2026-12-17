export interface AiJsonCompletionRequest {
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
}

export interface AiJsonCompletionResponse {
  rawJson: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
}

export interface AiProvider {
  readonly name: string;
  generateJson(req: AiJsonCompletionRequest): Promise<AiJsonCompletionResponse>;
}

/**
 * OpenAI-compatible structured JSON provider.
 * Activated only when AI_API_KEY is present in environment variables.
 */
export class OpenAiCompatibleProvider implements AiProvider {
  readonly name: string;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;

  constructor(options: {
    name?: string;
    apiKey: string;
    model?: string;
    baseUrl?: string;
  }) {
    this.name = options.name ?? "openai";
    this.apiKey = options.apiKey;
    this.model = options.model ?? "gpt-4o-mini";
    this.baseUrl = options.baseUrl ?? "https://api.openai.com/v1";
  }

  async generateJson(
    req: AiJsonCompletionRequest
  ): Promise<AiJsonCompletionResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      req.timeoutMs ?? 8000
    );

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: req.systemPrompt },
            { role: "user", content: req.userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`AI provider HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== "string") {
        throw new Error("AI provider returned empty content");
      }

      return {
        rawJson: content,
        provider: this.name,
        model: this.model,
        promptTokens: data?.usage?.prompt_tokens ?? 0,
        completionTokens: data?.usage?.completion_tokens ?? 0,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

export function getConfiguredAiProvider(): AiProvider | null {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey) return null;

  return new OpenAiCompatibleProvider({
    name: process.env.AI_PROVIDER || "openai",
    apiKey,
    model: process.env.AI_MODEL || "gpt-4o-mini",
    baseUrl: process.env.AI_BASE_URL || "https://api.openai.com/v1",
  });
}
