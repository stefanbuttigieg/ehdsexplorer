import { generateChatCompletion, streamChatCompletion, GatewayError, type ChatRequest } from '@lovable.dev/ai-gateway';

/** Preserve the saved model choice; unsupported choices fail instead of silently switching. */
export function requireChatModel(value: string) {
  if (value === 'google/gemini-2.5-flash' || value === 'google/gemini-3-flash-preview' ||
      value === 'google/gemini-3.1-flash-image-preview' || value === 'google/gemini-3.1-flash-image' ||
      value === 'google/gemini-3.1-pro-preview' ||
      value === 'google/gemini-2.5-flash-lite' || value === 'google/gemini-2.5-pro' ||
      value === 'openai/gpt-5' || value === 'openai/gpt-5-mini' ||
      value === 'openai/gpt-5-nano' || value === 'openai/gpt-5.2') return value;
  throw new Error('The configured AI model is not supported on the chat surface');
}

/** Keeps legacy callers' status/SSE/JSON handling while the SDK owns transport and credentials. */
export async function awaitGatewayChat<M extends ChatRequest['model']>(payload: Parameters<typeof generateChatCompletion<M>>[0], stream = false): Promise<Response> {
  try {
    if (stream) return (await streamChatCompletion<M>(payload)).toResponse();
    return Response.json(await generateChatCompletion<M>(payload));
  } catch (error) {
    if (error instanceof GatewayError) return Response.json({ error: error.message }, { status: error.httpStatus ?? 500 });
    throw error;
  }
}
