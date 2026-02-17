'use strict';

const Groq = require('groq-sdk');

class GroqService {
    constructor(logger) {
        this.client = new Groq({ apiKey: process.env.GROQ_API_KEY });
        this.model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
        this.logger = logger;
    }

    /**
     * Standard (non-streaming) chat completion
     */
    async chatCompletion(messages, options = {}) {
        const maxRetries = options.maxRetries || 3;
        let lastError;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const response = await this.client.chat.completions.create({
                    model: options.model || this.model,
                    messages,
                    temperature: options.temperature ?? 0.7,
                    max_tokens: options.max_tokens || 4096,
                    top_p: options.top_p ?? 1,
                    stream: false
                });

                return {
                    content: response.choices[0]?.message?.content || '',
                    usage: response.usage,
                    model: response.model,
                    finishReason: response.choices[0]?.finish_reason
                };
            } catch (err) {
                lastError = err;
                this.logger.warn({ attempt, err: err.message }, 'Groq API call failed, retrying...');

                // Rate limit: wait before retry
                if (err.status === 429) {
                    const waitMs = Math.min(2000 * Math.pow(2, attempt), 30000);
                    await new Promise(r => setTimeout(r, waitMs));
                } else if (err.status >= 500) {
                    await new Promise(r => setTimeout(r, 1000 * attempt));
                } else {
                    throw err; // Non-retryable error
                }
            }
        }

        throw lastError;
    }

    /**
     * Streaming chat completion — yields token chunks
     */
    async *streamCompletion(messages, options = {}) {
        const stream = await this.client.chat.completions.create({
            model: options.model || this.model,
            messages,
            temperature: options.temperature ?? 0.7,
            max_tokens: options.max_tokens || 4096,
            top_p: options.top_p ?? 1,
            stream: true
        });

        for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content;
            if (delta) {
                yield {
                    token: delta,
                    finishReason: chunk.choices[0]?.finish_reason
                };
            }
        }
    }

    /**
     * Parse a JSON response from the LLM (with fallback extraction)
     */
    parseJsonResponse(content) {
        try {
            // Try direct parse first
            return JSON.parse(content);
        } catch {
            // Extract JSON from markdown code blocks
            const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                try {
                    return JSON.parse(jsonMatch[1].trim());
                } catch {
                    // fall through
                }
            }

            // Try to find JSON object/array in the text
            const objectMatch = content.match(/(\{[\s\S]*\})/);
            if (objectMatch) {
                try {
                    return JSON.parse(objectMatch[1]);
                } catch {
                    // fall through
                }
            }

            this.logger.warn('Could not parse JSON from LLM response, returning raw text');
            return { raw_text: content };
        }
    }
}

module.exports = GroqService;
