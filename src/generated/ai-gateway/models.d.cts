/* oxlint-disable unicorn/no-abusive-eslint-disable */
/* oxlint-disable */
/* eslint-disable */
export type { GeneratedModelsBySurface } from "@lovable.dev/ai-gateway";

declare namespace ModelContract_aa393677798a6e79 {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ChatCompletionAllowedTools: {
            mode: "auto" | "required";
            tools: {
                [key: string]: unknown;
            }[];
        };
        ChatCompletionAllowedToolsChoice: {
            allowed_tools: components["schemas"]["ChatCompletionAllowedTools"];
            type: "allowed_tools";
        };
        ChatCompletionFunctionCallOption: {
            name: string;
        };
        ChatCompletionFunctions: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
        };
        ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        ChatCompletionMessageToolCalls: (components["schemas"]["ChatCompletionMessageToolCall"] | components["schemas"]["ChatCompletionMessageCustomToolCall"])[];
        ChatCompletionNamedToolChoice: {
            function: {
                name: string;
            };
            type: "function";
        };
        ChatCompletionNamedToolChoiceCustom: {
            custom: {
                name: string;
            };
            type: "custom";
        };
        ChatCompletionRequestAssistantMessage: {
            audio?: {
                id: string;
            } | null;
            content?: (string | components["schemas"]["ChatCompletionRequestAssistantMessageContentPart"][]) | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            name?: string;
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["ChatCompletionMessageToolCalls"];
        };
        ChatCompletionRequestAssistantMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartRefusal"];
        ChatCompletionRequestDeveloperMessage: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            name?: string;
            role: "developer";
        };
        ChatCompletionRequestFunctionMessage: {
            content: string | null;
            name: string;
            role: "function";
        };
        ChatCompletionRequestMessage: components["schemas"]["ChatCompletionRequestDeveloperMessage"] | components["schemas"]["ChatCompletionRequestSystemMessage"] | components["schemas"]["ChatCompletionRequestUserMessage"] | components["schemas"]["ChatCompletionRequestAssistantMessage"] | components["schemas"]["ChatCompletionRequestToolMessage"] | components["schemas"]["ChatCompletionRequestFunctionMessage"];
        ChatCompletionRequestMessageContentPartAudio: {
            input_audio: {
                data: string;
                format: "wav" | "mp3";
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "input_audio";
        };
        ChatCompletionRequestMessageContentPartFile: {
            file: {
                file_data?: string;
                file_id?: string;
                filename?: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "file";
        };
        ChatCompletionRequestMessageContentPartImage: {
            image_url: {
                detail?: "auto" | "low" | "high" | "original";
                url: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "image_url";
        };
        ChatCompletionRequestMessageContentPartRefusal: {
            refusal: string;
            type: "refusal";
        };
        ChatCompletionRequestMessageContentPartText: {
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            text: string;
            type: "text";
        };
        ChatCompletionRequestMessageContentPartVideo: {
            type: "video_url";
            video_url: {
                url: string;
            };
        };
        ChatCompletionRequestSystemMessage: {
            content: string | components["schemas"]["ChatCompletionRequestSystemMessageContentPart"][];
            name?: string;
            role: "system";
        };
        ChatCompletionRequestSystemMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestToolMessage: {
            content: string | components["schemas"]["ChatCompletionRequestToolMessageContentPart"][];
            role: "tool";
            tool_call_id: string;
        };
        ChatCompletionRequestToolMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestUserMessage: {
            content: string | components["schemas"]["ChatCompletionRequestUserMessageContentPart"][];
            name?: string;
            role: "user";
        };
        ChatCompletionRequestUserMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartImage"] | components["schemas"]["ChatCompletionRequestMessageContentPartAudio"] | components["schemas"]["ChatCompletionRequestMessageContentPartFile"] | components["schemas"]["ChatCompletionRequestMessageContentPartVideo"];
        ChatCompletionStreamOptions: {
            include_obfuscation?: boolean;
            include_usage?: boolean;
        } | null;
        ChatCompletionTool: {
            function: components["schemas"]["FunctionObject"];
            type: "function";
        };
        ChatCompletionToolChoiceOption: ("none" | "auto" | "required") | components["schemas"]["ChatCompletionAllowedToolsChoice"] | components["schemas"]["ChatCompletionNamedToolChoice"] | components["schemas"]["ChatCompletionNamedToolChoiceCustom"];
        ChatEvent: components["schemas"]["Output_CreateChatCompletionStreamResponse"] | components["schemas"]["GatewayErrorResponse"];
        ChatRequest: {
            audio?: never;
            frequency_penalty?: number | null;
            function_call?: ("none" | "auto") | components["schemas"]["ChatCompletionFunctionCallOption"];
            functions?: components["schemas"]["ChatCompletionFunctions"][];
            logit_bias?: {
                [key: string]: number;
            } | null;
            logprobs?: boolean | null;
            max_completion_tokens?: number | null;
            max_tokens?: number | null;
            messages: components["schemas"]["ChatCompletionRequestMessage"][];
            metadata?: components["schemas"]["Metadata"];
            modalities?: "text"[] | null;
            model: "google/gemini-3.1-flash-lite";
            moderation?: components["schemas"]["ModerationParam"] | null;
            n?: number | null;
            parallel_tool_calls?: components["schemas"]["ParallelToolCalls"];
            prediction?: components["schemas"]["PredictionContent"] | null;
            presence_penalty?: number | null;
            prompt_cache_key?: string | null;
            prompt_cache_options?: components["schemas"]["PromptCacheOptionsParam"];
            reasoning?: {
                effort?: string;
                enabled?: boolean;
                exclude?: boolean;
                max_tokens?: number;
            };
            reasoning_effort?: components["schemas"]["ReasoningEffort"];
            response_format?: components["schemas"]["ResponseFormatText"] | components["schemas"]["ResponseFormatJsonSchema"] | components["schemas"]["ResponseFormatJsonObject"];
            safety_identifier?: string | null;
            seed?: number | null;
            service_tier?: components["schemas"]["ServiceTier"];
            stop?: components["schemas"]["StopConfiguration"];
            stream?: boolean | null;
            stream_options?: components["schemas"]["ChatCompletionStreamOptions"];
            temperature?: number | null;
            tool_choice?: components["schemas"]["ChatCompletionToolChoiceOption"];
            tools?: (components["schemas"]["ChatCompletionTool"] | components["schemas"]["CustomToolChatCompletions"])[];
            top_logprobs?: number | null;
            top_p?: number | null;
            user?: string | null;
            verbosity?: components["schemas"]["Verbosity"];
            web_search_options?: {
                search_context_size?: components["schemas"]["WebSearchContextSize"];
                user_location?: {
                    approximate: components["schemas"]["WebSearchLocation"];
                    type: "approximate";
                } | null;
            };
        };
        ChatResponse: components["schemas"]["Output_CreateChatCompletionResponse"];
        CustomToolChatCompletions: {
            custom: {
                format?: {
                    type: "text";
                } | {
                    grammar: {
                        definition: string;
                        syntax: "lark" | "regex";
                    };
                    type: "grammar";
                };
                name: string;
            };
            type: "custom";
        };
        FunctionObject: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
            strict?: boolean | null;
        };
        FunctionParameters: {
            [key: string]: unknown;
        };
        GatewayErrorResponse: {
            error: {
                code?: string | null;
                message: string;
                metadata?: {
                    provider_name?: unknown;
                    raw?: unknown;
                };
                param?: unknown;
                type?: string;
            };
            usage?: {
                [key: string]: unknown;
            };
        };
        Metadata: {
            [key: string]: string;
        } | null;
        ModerationConfigParam: {
            mode: components["schemas"]["ModerationMode"];
        };
        ModerationMode: "score" | "block";
        ModerationParam: {
            model: string;
            policy?: components["schemas"]["ModerationPolicyParam"] | null;
        };
        ModerationPolicyParam: {
            input?: components["schemas"]["ModerationConfigParam"] | null;
            output?: components["schemas"]["ModerationConfigParam"] | null;
        };
        Output_ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        Output_ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        Output_ChatCompletionMessageToolCallChunk: {
            function?: {
                arguments?: string;
                name?: string;
            };
            id?: string;
            index: number;
            type?: "function";
        };
        Output_ChatCompletionMessageToolCalls: (components["schemas"]["Output_ChatCompletionMessageToolCall"] | components["schemas"]["Output_ChatCompletionMessageCustomToolCall"])[];
        Output_ChatCompletionModeration: {
            input: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
            output: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
        };
        Output_ChatCompletionModerationError: {
            code: string;
            message: string;
            type: "error";
        };
        Output_ChatCompletionModerationResults: {
            model: string;
            results: components["schemas"]["Output_ModerationResultBody"][];
            type: "moderation_results";
        };
        Output_ChatCompletionResponseMessage: {
            annotations?: {
                type: "url_citation";
                url_citation: {
                    end_index: number;
                    start_index: number;
                    title: string;
                    url: string;
                };
            }[];
            audio?: {
                data: string;
                expires_at: number;
                id: string;
                transcript: string;
            } | null;
            content: string | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCalls"] | null;
        };
        Output_ChatCompletionStreamResponseDelta: {
            content?: string | null;
            function_call?: {
                arguments?: string;
                name?: string;
            };
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role?: "developer" | "system" | "user" | "assistant" | "tool";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCallChunk"][];
        };
        Output_ChatCompletionTokenLogprob: {
            bytes: number[] | null;
            logprob: number;
            token: string;
            top_logprobs: {
                bytes: number[] | null;
                logprob: number;
                token: string;
            }[];
        };
        Output_CompletionUsage: {
            completion_tokens: number;
            completion_tokens_details?: {
                accepted_prediction_tokens?: number;
                audio_tokens?: number;
                image_tokens?: number;
                reasoning_tokens?: number;
                rejected_prediction_tokens?: number;
                text_tokens?: number;
            };
            prompt_tokens: number;
            prompt_tokens_details?: {
                audio_tokens?: number;
                cache_write_tokens?: number;
                cached_tokens?: number;
                image_tokens?: number;
                text_tokens?: number;
                video_tokens?: number;
            };
            total_tokens: number;
        };
        Output_CreateChatCompletionResponse: {
            choices: {
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                message: components["schemas"]["Output_ChatCompletionResponseMessage"];
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            metadata?: components["schemas"]["Output_Metadata"];
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            object: "chat.completion";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"];
        };
        Output_CreateChatCompletionStreamResponse: {
            choices: {
                delta: components["schemas"]["Output_ChatCompletionStreamResponseDelta"];
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | null | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            obfuscation?: string;
            object: "chat.completion.chunk";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"] | null;
        };
        Output_Metadata: {
            [key: string]: string;
        } | null;
        Output_ModerationInputType: "text" | "image";
        Output_ModerationResultBody: {
            categories: {
                [key: string]: boolean;
            };
            category_applied_input_types: {
                [key: string]: components["schemas"]["Output_ModerationInputType"][];
            };
            category_scores: {
                [key: string]: number;
            };
            flagged: boolean;
            model: string;
            type: "moderation_result";
        };
        Output_ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        ParallelToolCalls: boolean;
        PredictionContent: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            type: "content";
        };
        PromptCacheBreakpointParam: {
            mode: "explicit";
        };
        PromptCacheModeEnum: "implicit" | "explicit";
        PromptCacheOptionsParam: {
            mode?: components["schemas"]["PromptCacheModeEnum"];
            ttl?: components["schemas"]["PromptCacheTTLEnum"];
        };
        PromptCacheTTLEnum: "30m";
        ReasoningEffort: ("none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max") | null;
        ResponseFormatJsonObject: {
            type: "json_object";
        };
        ResponseFormatJsonSchema: {
            json_schema: {
                name: string;
                schema?: components["schemas"]["ResponseFormatJsonSchemaSchema"];
                strict?: boolean | null;
            };
            type: "json_schema";
        };
        ResponseFormatJsonSchemaSchema: {
            [key: string]: unknown;
        };
        ResponseFormatText: {
            type: "text";
        };
        ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        StopConfiguration: ((string | null) | string[]) | null;
        Verbosity: ("low" | "medium" | "high") | null;
        WebSearchContextSize: "low" | "medium" | "high";
        WebSearchLocation: {
            city?: string;
            country?: string;
            region?: string;
            timezone?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare namespace ModelContract_cd62f9d5ea30935d {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ChatCompletionAllowedTools: {
            mode: "auto" | "required";
            tools: {
                [key: string]: unknown;
            }[];
        };
        ChatCompletionAllowedToolsChoice: {
            allowed_tools: components["schemas"]["ChatCompletionAllowedTools"];
            type: "allowed_tools";
        };
        ChatCompletionFunctionCallOption: {
            name: string;
        };
        ChatCompletionFunctions: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
        };
        ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        ChatCompletionMessageToolCalls: (components["schemas"]["ChatCompletionMessageToolCall"] | components["schemas"]["ChatCompletionMessageCustomToolCall"])[];
        ChatCompletionNamedToolChoice: {
            function: {
                name: string;
            };
            type: "function";
        };
        ChatCompletionNamedToolChoiceCustom: {
            custom: {
                name: string;
            };
            type: "custom";
        };
        ChatCompletionRequestAssistantMessage: {
            audio?: {
                id: string;
            } | null;
            content?: (string | components["schemas"]["ChatCompletionRequestAssistantMessageContentPart"][]) | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            name?: string;
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["ChatCompletionMessageToolCalls"];
        };
        ChatCompletionRequestAssistantMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartRefusal"];
        ChatCompletionRequestDeveloperMessage: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            name?: string;
            role: "developer";
        };
        ChatCompletionRequestFunctionMessage: {
            content: string | null;
            name: string;
            role: "function";
        };
        ChatCompletionRequestMessage: components["schemas"]["ChatCompletionRequestDeveloperMessage"] | components["schemas"]["ChatCompletionRequestSystemMessage"] | components["schemas"]["ChatCompletionRequestUserMessage"] | components["schemas"]["ChatCompletionRequestAssistantMessage"] | components["schemas"]["ChatCompletionRequestToolMessage"] | components["schemas"]["ChatCompletionRequestFunctionMessage"];
        ChatCompletionRequestMessageContentPartAudio: {
            input_audio: {
                data: string;
                format: "wav" | "mp3";
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "input_audio";
        };
        ChatCompletionRequestMessageContentPartFile: {
            file: {
                file_data?: string;
                file_id?: string;
                filename?: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "file";
        };
        ChatCompletionRequestMessageContentPartImage: {
            image_url: {
                detail?: "auto" | "low" | "high" | "original";
                url: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "image_url";
        };
        ChatCompletionRequestMessageContentPartRefusal: {
            refusal: string;
            type: "refusal";
        };
        ChatCompletionRequestMessageContentPartText: {
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            text: string;
            type: "text";
        };
        ChatCompletionRequestMessageContentPartVideo: {
            type: "video_url";
            video_url: {
                url: string;
            };
        };
        ChatCompletionRequestSystemMessage: {
            content: string | components["schemas"]["ChatCompletionRequestSystemMessageContentPart"][];
            name?: string;
            role: "system";
        };
        ChatCompletionRequestSystemMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestToolMessage: {
            content: string | components["schemas"]["ChatCompletionRequestToolMessageContentPart"][];
            role: "tool";
            tool_call_id: string;
        };
        ChatCompletionRequestToolMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestUserMessage: {
            content: string | components["schemas"]["ChatCompletionRequestUserMessageContentPart"][];
            name?: string;
            role: "user";
        };
        ChatCompletionRequestUserMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartImage"] | components["schemas"]["ChatCompletionRequestMessageContentPartAudio"] | components["schemas"]["ChatCompletionRequestMessageContentPartFile"] | components["schemas"]["ChatCompletionRequestMessageContentPartVideo"];
        ChatCompletionStreamOptions: {
            include_obfuscation?: boolean;
            include_usage?: boolean;
        } | null;
        ChatCompletionTool: {
            function: components["schemas"]["FunctionObject"];
            type: "function";
        };
        ChatCompletionToolChoiceOption: ("none" | "auto" | "required") | components["schemas"]["ChatCompletionAllowedToolsChoice"] | components["schemas"]["ChatCompletionNamedToolChoice"] | components["schemas"]["ChatCompletionNamedToolChoiceCustom"];
        ChatEvent: components["schemas"]["Output_CreateChatCompletionStreamResponse"] | components["schemas"]["GatewayErrorResponse"];
        ChatRequest: {
            audio?: never;
            frequency_penalty?: number | null;
            function_call?: ("none" | "auto") | components["schemas"]["ChatCompletionFunctionCallOption"];
            functions?: components["schemas"]["ChatCompletionFunctions"][];
            logit_bias?: {
                [key: string]: number;
            } | null;
            logprobs?: boolean | null;
            max_completion_tokens?: number | null;
            max_tokens?: number | null;
            messages: components["schemas"]["ChatCompletionRequestMessage"][];
            metadata?: components["schemas"]["Metadata"];
            modalities?: "text"[] | null;
            model: "google/gemini-3.8-flash";
            moderation?: components["schemas"]["ModerationParam"] | null;
            n?: number | null;
            parallel_tool_calls?: components["schemas"]["ParallelToolCalls"];
            prediction?: components["schemas"]["PredictionContent"] | null;
            presence_penalty?: number | null;
            prompt_cache_key?: string | null;
            prompt_cache_options?: components["schemas"]["PromptCacheOptionsParam"];
            reasoning?: {
                effort?: string;
                enabled?: boolean;
                exclude?: boolean;
                max_tokens?: number;
            };
            reasoning_effort?: components["schemas"]["ReasoningEffort"];
            response_format?: components["schemas"]["ResponseFormatText"] | components["schemas"]["ResponseFormatJsonSchema"] | components["schemas"]["ResponseFormatJsonObject"];
            safety_identifier?: string | null;
            seed?: number | null;
            service_tier?: components["schemas"]["ServiceTier"];
            stop?: components["schemas"]["StopConfiguration"];
            stream?: boolean | null;
            stream_options?: components["schemas"]["ChatCompletionStreamOptions"];
            temperature?: number | null;
            tool_choice?: components["schemas"]["ChatCompletionToolChoiceOption"];
            tools?: (components["schemas"]["ChatCompletionTool"] | components["schemas"]["CustomToolChatCompletions"])[];
            top_logprobs?: number | null;
            top_p?: number | null;
            user?: string | null;
            verbosity?: components["schemas"]["Verbosity"];
            web_search_options?: {
                search_context_size?: components["schemas"]["WebSearchContextSize"];
                user_location?: {
                    approximate: components["schemas"]["WebSearchLocation"];
                    type: "approximate";
                } | null;
            };
        };
        ChatResponse: components["schemas"]["Output_CreateChatCompletionResponse"];
        CustomToolChatCompletions: {
            custom: {
                format?: {
                    type: "text";
                } | {
                    grammar: {
                        definition: string;
                        syntax: "lark" | "regex";
                    };
                    type: "grammar";
                };
                name: string;
            };
            type: "custom";
        };
        FunctionObject: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
            strict?: boolean | null;
        };
        FunctionParameters: {
            [key: string]: unknown;
        };
        GatewayErrorResponse: {
            error: {
                code?: string | null;
                message: string;
                metadata?: {
                    provider_name?: unknown;
                    raw?: unknown;
                };
                param?: unknown;
                type?: string;
            };
            usage?: {
                [key: string]: unknown;
            };
        };
        Metadata: {
            [key: string]: string;
        } | null;
        ModerationConfigParam: {
            mode: components["schemas"]["ModerationMode"];
        };
        ModerationMode: "score" | "block";
        ModerationParam: {
            model: string;
            policy?: components["schemas"]["ModerationPolicyParam"] | null;
        };
        ModerationPolicyParam: {
            input?: components["schemas"]["ModerationConfigParam"] | null;
            output?: components["schemas"]["ModerationConfigParam"] | null;
        };
        Output_ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        Output_ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        Output_ChatCompletionMessageToolCallChunk: {
            function?: {
                arguments?: string;
                name?: string;
            };
            id?: string;
            index: number;
            type?: "function";
        };
        Output_ChatCompletionMessageToolCalls: (components["schemas"]["Output_ChatCompletionMessageToolCall"] | components["schemas"]["Output_ChatCompletionMessageCustomToolCall"])[];
        Output_ChatCompletionModeration: {
            input: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
            output: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
        };
        Output_ChatCompletionModerationError: {
            code: string;
            message: string;
            type: "error";
        };
        Output_ChatCompletionModerationResults: {
            model: string;
            results: components["schemas"]["Output_ModerationResultBody"][];
            type: "moderation_results";
        };
        Output_ChatCompletionResponseMessage: {
            annotations?: {
                type: "url_citation";
                url_citation: {
                    end_index: number;
                    start_index: number;
                    title: string;
                    url: string;
                };
            }[];
            audio?: {
                data: string;
                expires_at: number;
                id: string;
                transcript: string;
            } | null;
            content: string | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCalls"] | null;
        };
        Output_ChatCompletionStreamResponseDelta: {
            content?: string | null;
            function_call?: {
                arguments?: string;
                name?: string;
            };
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role?: "developer" | "system" | "user" | "assistant" | "tool";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCallChunk"][];
        };
        Output_ChatCompletionTokenLogprob: {
            bytes: number[] | null;
            logprob: number;
            token: string;
            top_logprobs: {
                bytes: number[] | null;
                logprob: number;
                token: string;
            }[];
        };
        Output_CompletionUsage: {
            completion_tokens: number;
            completion_tokens_details?: {
                accepted_prediction_tokens?: number;
                audio_tokens?: number;
                image_tokens?: number;
                reasoning_tokens?: number;
                rejected_prediction_tokens?: number;
                text_tokens?: number;
            };
            prompt_tokens: number;
            prompt_tokens_details?: {
                audio_tokens?: number;
                cache_write_tokens?: number;
                cached_tokens?: number;
                image_tokens?: number;
                text_tokens?: number;
                video_tokens?: number;
            };
            total_tokens: number;
        };
        Output_CreateChatCompletionResponse: {
            choices: {
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                message: components["schemas"]["Output_ChatCompletionResponseMessage"];
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            metadata?: components["schemas"]["Output_Metadata"];
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            object: "chat.completion";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"];
        };
        Output_CreateChatCompletionStreamResponse: {
            choices: {
                delta: components["schemas"]["Output_ChatCompletionStreamResponseDelta"];
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | null | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            obfuscation?: string;
            object: "chat.completion.chunk";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"] | null;
        };
        Output_Metadata: {
            [key: string]: string;
        } | null;
        Output_ModerationInputType: "text" | "image";
        Output_ModerationResultBody: {
            categories: {
                [key: string]: boolean;
            };
            category_applied_input_types: {
                [key: string]: components["schemas"]["Output_ModerationInputType"][];
            };
            category_scores: {
                [key: string]: number;
            };
            flagged: boolean;
            model: string;
            type: "moderation_result";
        };
        Output_ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        ParallelToolCalls: boolean;
        PredictionContent: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            type: "content";
        };
        PromptCacheBreakpointParam: {
            mode: "explicit";
        };
        PromptCacheModeEnum: "implicit" | "explicit";
        PromptCacheOptionsParam: {
            mode?: components["schemas"]["PromptCacheModeEnum"];
            ttl?: components["schemas"]["PromptCacheTTLEnum"];
        };
        PromptCacheTTLEnum: "30m";
        ReasoningEffort: ("none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max") | null;
        ResponseFormatJsonObject: {
            type: "json_object";
        };
        ResponseFormatJsonSchema: {
            json_schema: {
                name: string;
                schema?: components["schemas"]["ResponseFormatJsonSchemaSchema"];
                strict?: boolean | null;
            };
            type: "json_schema";
        };
        ResponseFormatJsonSchemaSchema: {
            [key: string]: unknown;
        };
        ResponseFormatText: {
            type: "text";
        };
        ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        StopConfiguration: ((string | null) | string[]) | null;
        Verbosity: ("low" | "medium" | "high") | null;
        WebSearchContextSize: "low" | "medium" | "high";
        WebSearchLocation: {
            city?: string;
            country?: string;
            region?: string;
            timezone?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare namespace ModelContract_962e7b87ec69a9e3 {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ChatCompletionAllowedTools: {
            mode: "auto" | "required";
            tools: {
                [key: string]: unknown;
            }[];
        };
        ChatCompletionAllowedToolsChoice: {
            allowed_tools: components["schemas"]["ChatCompletionAllowedTools"];
            type: "allowed_tools";
        };
        ChatCompletionFunctionCallOption: {
            name: string;
        };
        ChatCompletionFunctions: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
        };
        ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        ChatCompletionMessageToolCalls: (components["schemas"]["ChatCompletionMessageToolCall"] | components["schemas"]["ChatCompletionMessageCustomToolCall"])[];
        ChatCompletionNamedToolChoice: {
            function: {
                name: string;
            };
            type: "function";
        };
        ChatCompletionNamedToolChoiceCustom: {
            custom: {
                name: string;
            };
            type: "custom";
        };
        ChatCompletionRequestAssistantMessage: {
            audio?: {
                id: string;
            } | null;
            content?: (string | components["schemas"]["ChatCompletionRequestAssistantMessageContentPart"][]) | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            name?: string;
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["ChatCompletionMessageToolCalls"];
        };
        ChatCompletionRequestAssistantMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartRefusal"];
        ChatCompletionRequestDeveloperMessage: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            name?: string;
            role: "developer";
        };
        ChatCompletionRequestFunctionMessage: {
            content: string | null;
            name: string;
            role: "function";
        };
        ChatCompletionRequestMessage: components["schemas"]["ChatCompletionRequestDeveloperMessage"] | components["schemas"]["ChatCompletionRequestSystemMessage"] | components["schemas"]["ChatCompletionRequestUserMessage"] | components["schemas"]["ChatCompletionRequestAssistantMessage"] | components["schemas"]["ChatCompletionRequestToolMessage"] | components["schemas"]["ChatCompletionRequestFunctionMessage"];
        ChatCompletionRequestMessageContentPartAudio: {
            input_audio: {
                data: string;
                format: "wav" | "mp3";
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "input_audio";
        };
        ChatCompletionRequestMessageContentPartFile: {
            file: {
                file_data?: string;
                file_id?: string;
                filename?: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "file";
        };
        ChatCompletionRequestMessageContentPartImage: {
            image_url: {
                detail?: "auto" | "low" | "high" | "original";
                url: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "image_url";
        };
        ChatCompletionRequestMessageContentPartRefusal: {
            refusal: string;
            type: "refusal";
        };
        ChatCompletionRequestMessageContentPartText: {
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            text: string;
            type: "text";
        };
        ChatCompletionRequestMessageContentPartVideo: {
            type: "video_url";
            video_url: {
                url: string;
            };
        };
        ChatCompletionRequestSystemMessage: {
            content: string | components["schemas"]["ChatCompletionRequestSystemMessageContentPart"][];
            name?: string;
            role: "system";
        };
        ChatCompletionRequestSystemMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestToolMessage: {
            content: string | components["schemas"]["ChatCompletionRequestToolMessageContentPart"][];
            role: "tool";
            tool_call_id: string;
        };
        ChatCompletionRequestToolMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestUserMessage: {
            content: string | components["schemas"]["ChatCompletionRequestUserMessageContentPart"][];
            name?: string;
            role: "user";
        };
        ChatCompletionRequestUserMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartImage"] | components["schemas"]["ChatCompletionRequestMessageContentPartAudio"] | components["schemas"]["ChatCompletionRequestMessageContentPartFile"] | components["schemas"]["ChatCompletionRequestMessageContentPartVideo"];
        ChatCompletionStreamOptions: {
            include_obfuscation?: boolean;
            include_usage?: boolean;
        } | null;
        ChatCompletionTool: {
            function: components["schemas"]["FunctionObject"];
            type: "function";
        };
        ChatCompletionToolChoiceOption: ("none" | "auto" | "required") | components["schemas"]["ChatCompletionAllowedToolsChoice"] | components["schemas"]["ChatCompletionNamedToolChoice"] | components["schemas"]["ChatCompletionNamedToolChoiceCustom"];
        ChatEvent: components["schemas"]["Output_CreateChatCompletionStreamResponse"] | components["schemas"]["GatewayErrorResponse"];
        ChatRequest: {
            audio?: never;
            frequency_penalty?: number | null;
            function_call?: ("none" | "auto") | components["schemas"]["ChatCompletionFunctionCallOption"];
            functions?: components["schemas"]["ChatCompletionFunctions"][];
            logit_bias?: {
                [key: string]: number;
            } | null;
            logprobs?: boolean | null;
            max_completion_tokens?: number | null;
            max_tokens?: number | null;
            messages: components["schemas"]["ChatCompletionRequestMessage"][];
            metadata?: components["schemas"]["Metadata"];
            modalities?: "text"[] | null;
            model: "google/gemini-3.8-flash";
            moderation?: components["schemas"]["ModerationParam"] | null;
            n?: number | null;
            parallel_tool_calls?: components["schemas"]["ParallelToolCalls"];
            prediction?: components["schemas"]["PredictionContent"] | null;
            presence_penalty?: number | null;
            prompt_cache_key?: string | null;
            prompt_cache_options?: components["schemas"]["PromptCacheOptionsParam"];
            reasoning?: {
                effort?: string;
                enabled?: boolean;
                exclude?: boolean;
                max_tokens?: number;
            };
            reasoning_effort?: components["schemas"]["ReasoningEffort"];
            response_format?: components["schemas"]["ResponseFormatText"] | components["schemas"]["ResponseFormatJsonSchema"] | components["schemas"]["ResponseFormatJsonObject"];
            safety_identifier?: string | null;
            seed?: number | null;
            service_tier?: components["schemas"]["ServiceTier"];
            stop?: components["schemas"]["StopConfiguration"];
            stream?: boolean | null;
            stream_options?: components["schemas"]["ChatCompletionStreamOptions"];
            temperature?: number | null;
            tool_choice?: components["schemas"]["ChatCompletionToolChoiceOption"];
            tools?: (components["schemas"]["ChatCompletionTool"] | components["schemas"]["CustomToolChatCompletions"])[];
            top_logprobs?: number | null;
            top_p?: number | null;
            user?: string | null;
            verbosity?: components["schemas"]["Verbosity"];
            web_search_options?: {
                search_context_size?: components["schemas"]["WebSearchContextSize"];
                user_location?: {
                    approximate: components["schemas"]["WebSearchLocation"];
                    type: "approximate";
                } | null;
            };
        };
        ChatResponse: components["schemas"]["Output_CreateChatCompletionResponse"];
        CustomToolChatCompletions: {
            custom: {
                format?: {
                    type: "text";
                } | {
                    grammar: {
                        definition: string;
                        syntax: "lark" | "regex";
                    };
                    type: "grammar";
                };
                name: string;
            };
            type: "custom";
        };
        FunctionObject: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
            strict?: boolean | null;
        };
        FunctionParameters: {
            [key: string]: unknown;
        };
        GatewayErrorResponse: {
            error: {
                code?: string | null;
                message: string;
                metadata?: {
                    provider_name?: unknown;
                    raw?: unknown;
                };
                param?: unknown;
                type?: string;
            };
            usage?: {
                [key: string]: unknown;
            };
        };
        Metadata: {
            [key: string]: string;
        } | null;
        ModerationConfigParam: {
            mode: components["schemas"]["ModerationMode"];
        };
        ModerationMode: "score" | "block";
        ModerationParam: {
            model: string;
            policy?: components["schemas"]["ModerationPolicyParam"] | null;
        };
        ModerationPolicyParam: {
            input?: components["schemas"]["ModerationConfigParam"] | null;
            output?: components["schemas"]["ModerationConfigParam"] | null;
        };
        Output_ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        Output_ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        Output_ChatCompletionMessageToolCallChunk: {
            function?: {
                arguments?: string;
                name?: string;
            };
            id?: string;
            index: number;
            type?: "function";
        };
        Output_ChatCompletionMessageToolCalls: (components["schemas"]["Output_ChatCompletionMessageToolCall"] | components["schemas"]["Output_ChatCompletionMessageCustomToolCall"])[];
        Output_ChatCompletionModeration: {
            input: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
            output: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
        };
        Output_ChatCompletionModerationError: {
            code: string;
            message: string;
            type: "error";
        };
        Output_ChatCompletionModerationResults: {
            model: string;
            results: components["schemas"]["Output_ModerationResultBody"][];
            type: "moderation_results";
        };
        Output_ChatCompletionResponseMessage: {
            annotations?: {
                type: "url_citation";
                url_citation: {
                    end_index: number;
                    start_index: number;
                    title: string;
                    url: string;
                };
            }[];
            audio?: {
                data: string;
                expires_at: number;
                id: string;
                transcript: string;
            } | null;
            content: string | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCalls"] | null;
        };
        Output_ChatCompletionStreamResponseDelta: {
            content?: string | null;
            function_call?: {
                arguments?: string;
                name?: string;
            };
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role?: "developer" | "system" | "user" | "assistant" | "tool";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCallChunk"][];
        };
        Output_ChatCompletionTokenLogprob: {
            bytes: number[] | null;
            logprob: number;
            token: string;
            top_logprobs: {
                bytes: number[] | null;
                logprob: number;
                token: string;
            }[];
        };
        Output_CompletionUsage: {
            completion_tokens: number;
            completion_tokens_details?: {
                accepted_prediction_tokens?: number;
                audio_tokens?: number;
                image_tokens?: number;
                reasoning_tokens?: number;
                rejected_prediction_tokens?: number;
                text_tokens?: number;
            };
            prompt_tokens: number;
            prompt_tokens_details?: {
                audio_tokens?: number;
                cache_write_tokens?: number;
                cached_tokens?: number;
                image_tokens?: number;
                text_tokens?: number;
                video_tokens?: number;
            };
            total_tokens: number;
        };
        Output_CreateChatCompletionResponse: {
            choices: {
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                message: components["schemas"]["Output_ChatCompletionResponseMessage"];
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            metadata?: components["schemas"]["Output_Metadata"];
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            object: "chat.completion";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"];
        };
        Output_CreateChatCompletionStreamResponse: {
            choices: {
                delta: components["schemas"]["Output_ChatCompletionStreamResponseDelta"];
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | null | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            obfuscation?: string;
            object: "chat.completion.chunk";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"] | null;
        };
        Output_Metadata: {
            [key: string]: string;
        } | null;
        Output_ModerationInputType: "text" | "image";
        Output_ModerationResultBody: {
            categories: {
                [key: string]: boolean;
            };
            category_applied_input_types: {
                [key: string]: components["schemas"]["Output_ModerationInputType"][];
            };
            category_scores: {
                [key: string]: number;
            };
            flagged: boolean;
            model: string;
            type: "moderation_result";
        };
        Output_ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        ParallelToolCalls: boolean;
        PredictionContent: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            type: "content";
        };
        PromptCacheBreakpointParam: {
            mode: "explicit";
        };
        PromptCacheModeEnum: "implicit" | "explicit";
        PromptCacheOptionsParam: {
            mode?: components["schemas"]["PromptCacheModeEnum"];
            ttl?: components["schemas"]["PromptCacheTTLEnum"];
        };
        PromptCacheTTLEnum: "30m";
        ReasoningEffort: ("none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max") | null;
        ResponseFormatJsonObject: {
            type: "json_object";
        };
        ResponseFormatJsonSchema: {
            json_schema: {
                name: string;
                schema?: components["schemas"]["ResponseFormatJsonSchemaSchema"];
                strict?: boolean | null;
            };
            type: "json_schema";
        };
        ResponseFormatJsonSchemaSchema: {
            [key: string]: unknown;
        };
        ResponseFormatText: {
            type: "text";
        };
        ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        StopConfiguration: ((string | null) | string[]) | null;
        Verbosity: ("low" | "medium" | "high") | null;
        WebSearchContextSize: "low" | "medium" | "high";
        WebSearchLocation: {
            city?: string;
            country?: string;
            region?: string;
            timezone?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare namespace ModelContract_2912e3c8d0d36fbc {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ChatCompletionAllowedTools: {
            mode: "auto" | "required";
            tools: {
                [key: string]: unknown;
            }[];
        };
        ChatCompletionAllowedToolsChoice: {
            allowed_tools: components["schemas"]["ChatCompletionAllowedTools"];
            type: "allowed_tools";
        };
        ChatCompletionFunctionCallOption: {
            name: string;
        };
        ChatCompletionFunctions: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
        };
        ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        ChatCompletionMessageToolCalls: (components["schemas"]["ChatCompletionMessageToolCall"] | components["schemas"]["ChatCompletionMessageCustomToolCall"])[];
        ChatCompletionNamedToolChoice: {
            function: {
                name: string;
            };
            type: "function";
        };
        ChatCompletionNamedToolChoiceCustom: {
            custom: {
                name: string;
            };
            type: "custom";
        };
        ChatCompletionRequestAssistantMessage: {
            audio?: {
                id: string;
            } | null;
            content?: (string | components["schemas"]["ChatCompletionRequestAssistantMessageContentPart"][]) | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            name?: string;
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["ChatCompletionMessageToolCalls"];
        };
        ChatCompletionRequestAssistantMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartRefusal"];
        ChatCompletionRequestDeveloperMessage: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            name?: string;
            role: "developer";
        };
        ChatCompletionRequestFunctionMessage: {
            content: string | null;
            name: string;
            role: "function";
        };
        ChatCompletionRequestMessage: components["schemas"]["ChatCompletionRequestDeveloperMessage"] | components["schemas"]["ChatCompletionRequestSystemMessage"] | components["schemas"]["ChatCompletionRequestUserMessage"] | components["schemas"]["ChatCompletionRequestAssistantMessage"] | components["schemas"]["ChatCompletionRequestToolMessage"] | components["schemas"]["ChatCompletionRequestFunctionMessage"];
        ChatCompletionRequestMessageContentPartAudio: {
            input_audio: {
                data: string;
                format: "wav" | "mp3";
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "input_audio";
        };
        ChatCompletionRequestMessageContentPartFile: {
            file: {
                file_data?: string;
                file_id?: string;
                filename?: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "file";
        };
        ChatCompletionRequestMessageContentPartImage: {
            image_url: {
                detail?: "auto" | "low" | "high" | "original";
                url: string;
            };
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            type: "image_url";
        };
        ChatCompletionRequestMessageContentPartRefusal: {
            refusal: string;
            type: "refusal";
        };
        ChatCompletionRequestMessageContentPartText: {
            prompt_cache_breakpoint?: components["schemas"]["PromptCacheBreakpointParam"];
            text: string;
            type: "text";
        };
        ChatCompletionRequestMessageContentPartVideo: {
            type: "video_url";
            video_url: {
                url: string;
            };
        };
        ChatCompletionRequestSystemMessage: {
            content: string | components["schemas"]["ChatCompletionRequestSystemMessageContentPart"][];
            name?: string;
            role: "system";
        };
        ChatCompletionRequestSystemMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestToolMessage: {
            content: string | components["schemas"]["ChatCompletionRequestToolMessageContentPart"][];
            role: "tool";
            tool_call_id: string;
        };
        ChatCompletionRequestToolMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"];
        ChatCompletionRequestUserMessage: {
            content: string | components["schemas"]["ChatCompletionRequestUserMessageContentPart"][];
            name?: string;
            role: "user";
        };
        ChatCompletionRequestUserMessageContentPart: components["schemas"]["ChatCompletionRequestMessageContentPartText"] | components["schemas"]["ChatCompletionRequestMessageContentPartImage"] | components["schemas"]["ChatCompletionRequestMessageContentPartAudio"] | components["schemas"]["ChatCompletionRequestMessageContentPartFile"] | components["schemas"]["ChatCompletionRequestMessageContentPartVideo"];
        ChatCompletionStreamOptions: {
            include_obfuscation?: boolean;
            include_usage?: boolean;
        } | null;
        ChatCompletionTool: {
            function: components["schemas"]["FunctionObject"];
            type: "function";
        };
        ChatCompletionToolChoiceOption: ("none" | "auto" | "required") | components["schemas"]["ChatCompletionAllowedToolsChoice"] | components["schemas"]["ChatCompletionNamedToolChoice"] | components["schemas"]["ChatCompletionNamedToolChoiceCustom"];
        ChatEvent: components["schemas"]["Output_CreateChatCompletionStreamResponse"] | components["schemas"]["GatewayErrorResponse"];
        ChatRequest: {
            audio?: never;
            frequency_penalty?: number | null;
            function_call?: ("none" | "auto") | components["schemas"]["ChatCompletionFunctionCallOption"];
            functions?: components["schemas"]["ChatCompletionFunctions"][];
            image_config?: components["schemas"]["GatewayImageConfig"];
            logit_bias?: {
                [key: string]: number;
            } | null;
            logprobs?: boolean | null;
            max_completion_tokens?: number | null;
            max_tokens?: number | null;
            messages: components["schemas"]["ChatCompletionRequestMessage"][];
            metadata?: components["schemas"]["Metadata"];
            modalities?: ("text" | "image")[] | null;
            model: "google/gemini-3.1-flash-image";
            moderation?: components["schemas"]["ModerationParam"] | null;
            n?: number | null;
            parallel_tool_calls?: components["schemas"]["ParallelToolCalls"];
            prediction?: components["schemas"]["PredictionContent"] | null;
            presence_penalty?: number | null;
            prompt_cache_key?: string | null;
            prompt_cache_options?: components["schemas"]["PromptCacheOptionsParam"];
            reasoning?: {
                effort?: string;
                enabled?: boolean;
                exclude?: boolean;
                max_tokens?: number;
            };
            reasoning_effort?: components["schemas"]["ReasoningEffort"];
            response_format?: components["schemas"]["ResponseFormatText"] | components["schemas"]["ResponseFormatJsonSchema"] | components["schemas"]["ResponseFormatJsonObject"];
            safety_identifier?: string | null;
            seed?: number | null;
            service_tier?: components["schemas"]["ServiceTier"];
            stop?: components["schemas"]["StopConfiguration"];
            stream?: boolean | null;
            stream_options?: components["schemas"]["ChatCompletionStreamOptions"];
            temperature?: number | null;
            tool_choice?: components["schemas"]["ChatCompletionToolChoiceOption"];
            tools?: (components["schemas"]["ChatCompletionTool"] | components["schemas"]["CustomToolChatCompletions"])[];
            top_logprobs?: number | null;
            top_p?: number | null;
            user?: string | null;
            verbosity?: components["schemas"]["Verbosity"];
            web_search_options?: {
                search_context_size?: components["schemas"]["WebSearchContextSize"];
                user_location?: {
                    approximate: components["schemas"]["WebSearchLocation"];
                    type: "approximate";
                } | null;
            };
        };
        ChatResponse: components["schemas"]["Output_CreateChatCompletionResponse"];
        CustomToolChatCompletions: {
            custom: {
                format?: {
                    type: "text";
                } | {
                    grammar: {
                        definition: string;
                        syntax: "lark" | "regex";
                    };
                    type: "grammar";
                };
                name: string;
            };
            type: "custom";
        };
        FunctionObject: {
            name: string;
            parameters?: components["schemas"]["FunctionParameters"];
            strict?: boolean | null;
        };
        FunctionParameters: {
            [key: string]: unknown;
        };
        GatewayErrorObject: {
            code?: string | null;
            message: string;
            metadata?: {
                provider_name?: unknown;
                raw?: unknown;
            };
            param?: unknown;
            type?: string;
        };
        GatewayErrorResponse: {
            error: {
                code?: string | null;
                message: string;
                metadata?: {
                    provider_name?: unknown;
                    raw?: unknown;
                };
                param?: unknown;
                type?: string;
            };
            usage?: {
                [key: string]: unknown;
            };
        };
        GatewayImageConfig: {
            aspect_ratio?: string;
            image_size?: string;
        };
        ImageChatRequest: {
            audio?: never;
            frequency_penalty?: number | null;
            function_call?: ("none" | "auto") | components["schemas"]["ChatCompletionFunctionCallOption"];
            functions?: components["schemas"]["ChatCompletionFunctions"][];
            image_config?: components["schemas"]["GatewayImageConfig"];
            logit_bias?: {
                [key: string]: number;
            } | null;
            logprobs?: boolean | null;
            max_completion_tokens?: number | null;
            max_tokens?: number | null;
            messages: components["schemas"]["ChatCompletionRequestMessage"][];
            metadata?: components["schemas"]["Metadata"];
            modalities?: ("text" | "image")[] | null;
            model: "google/gemini-3.1-flash-image";
            moderation?: components["schemas"]["ModerationParam"] | null;
            n?: number | null;
            parallel_tool_calls?: components["schemas"]["ParallelToolCalls"];
            prediction?: components["schemas"]["PredictionContent"] | null;
            presence_penalty?: number | null;
            prompt_cache_key?: string | null;
            prompt_cache_options?: components["schemas"]["PromptCacheOptionsParam"];
            reasoning?: {
                effort?: string;
                enabled?: boolean;
                exclude?: boolean;
                max_tokens?: number;
            };
            reasoning_effort?: components["schemas"]["ReasoningEffort"];
            response_format?: components["schemas"]["ResponseFormatText"] | components["schemas"]["ResponseFormatJsonSchema"] | components["schemas"]["ResponseFormatJsonObject"];
            safety_identifier?: string | null;
            seed?: number | null;
            service_tier?: components["schemas"]["ServiceTier"];
            stop?: components["schemas"]["StopConfiguration"];
            stream?: boolean | null;
            stream_options?: components["schemas"]["ChatCompletionStreamOptions"];
            temperature?: number | null;
            tool_choice?: components["schemas"]["ChatCompletionToolChoiceOption"];
            tools?: (components["schemas"]["ChatCompletionTool"] | components["schemas"]["CustomToolChatCompletions"])[];
            top_logprobs?: number | null;
            top_p?: number | null;
            user?: string | null;
            verbosity?: components["schemas"]["Verbosity"];
            web_search_options?: {
                search_context_size?: components["schemas"]["WebSearchContextSize"];
                user_location?: {
                    approximate: components["schemas"]["WebSearchLocation"];
                    type: "approximate";
                } | null;
            };
        };
        ImageData: {
            b64_json?: string;
            revised_prompt?: string;
            url?: string;
        };
        ImageEvent: {
            b64_json?: string;
            created_at?: number;
            partial_image_index?: number;
            type: "image_generation.partial_image" | "image_generation.completed";
            usage?: components["schemas"]["ImageUsage"];
        } | {
            error: components["schemas"]["GatewayErrorObject"];
            type: "error";
        } | components["schemas"]["GatewayErrorResponse"];
        ImagePromptRequest: {
            image_config?: components["schemas"]["GatewayImageConfig"];
            model: "google/gemini-3.1-flash-image";
            prompt: string;
            stream?: boolean | null;
            user?: string;
        };
        ImageRequest: components["schemas"]["NativeRequest"] | components["schemas"]["ImagePromptRequest"] | components["schemas"]["ImageChatRequest"];
        ImageResponse: {
            created?: number;
            data: components["schemas"]["ImageData"][];
            usage?: components["schemas"]["ImageUsage"];
        };
        ImageUsage: {
            input_tokens: number;
            input_tokens_details?: {
                cached_tokens?: number;
                image_tokens?: number;
            };
            output_tokens: number;
            output_tokens_details?: {
                text_tokens?: number;
            };
            total_tokens: number;
        };
        Metadata: {
            [key: string]: string;
        } | null;
        ModerationConfigParam: {
            mode: components["schemas"]["ModerationMode"];
        };
        ModerationMode: "score" | "block";
        ModerationParam: {
            model: string;
            policy?: components["schemas"]["ModerationPolicyParam"] | null;
        };
        ModerationPolicyParam: {
            input?: components["schemas"]["ModerationConfigParam"] | null;
            output?: components["schemas"]["ModerationConfigParam"] | null;
        };
        Native_AspectRatio: "ASPECT_RATIO_UNSPECIFIED" | "ASPECT_RATIO_ONE_BY_ONE" | "ASPECT_RATIO_TWO_BY_THREE" | "ASPECT_RATIO_THREE_BY_TWO" | "ASPECT_RATIO_THREE_BY_FOUR" | "ASPECT_RATIO_FOUR_BY_THREE" | "ASPECT_RATIO_FOUR_BY_FIVE" | "ASPECT_RATIO_FIVE_BY_FOUR" | "ASPECT_RATIO_NINE_BY_SIXTEEN" | "ASPECT_RATIO_SIXTEEN_BY_NINE" | "ASPECT_RATIO_TWENTY_ONE_BY_NINE" | "ASPECT_RATIO_ONE_BY_EIGHT" | "ASPECT_RATIO_EIGHT_BY_ONE" | "ASPECT_RATIO_ONE_BY_FOUR" | "ASPECT_RATIO_FOUR_BY_ONE";
        Native_AudioResponseFormat: {
            bitRate?: number | null;
            delivery?: components["schemas"]["Native_Delivery"] | null;
            mimeType?: string | null;
            sampleRate?: number | null;
        };
        Native_AudioTranscriptionConfig: {
            adaptationPhrases?: string[] | null;
            customVocabulary?: string[] | null;
            diarization?: boolean | null;
            languageAuto?: components["schemas"]["Native_LanguageAuto"] | null;
            languageCodes?: string[] | null;
            languageHints?: components["schemas"]["Native_LanguageHints"] | null;
            mode?: components["schemas"]["Native_AudioTranscriptionConfigMode"] | null;
            wordTimestamp?: boolean | null;
        };
        Native_AudioTranscriptionConfigMode: "MODE_UNSPECIFIED" | "VERBATIM" | "SMART";
        Native_Blob: {
            data?: string | null;
            displayName?: string | null;
            mimeType?: string | null;
        };
        Native_CodeExecutionResult: {
            id?: string | null;
            outcome?: components["schemas"]["Native_Outcome"] | null;
            output?: string | null;
        };
        Native_Delivery: "DELIVERY_UNSPECIFIED" | "INLINE" | "URI";
        Native_ExecutableCode: {
            code?: string | null;
            id?: string | null;
            language?: components["schemas"]["Native_Language"] | null;
        };
        Native_FeatureSelectionPreference: "FEATURE_SELECTION_PREFERENCE_UNSPECIFIED" | "PRIORITIZE_QUALITY" | "BALANCED" | "PRIORITIZE_COST";
        Native_FunctionCall: {
            args?: {
                [key: string]: unknown;
            } | null;
            id?: string | null;
            name?: string | null;
            partialArgs?: components["schemas"]["Native_PartialArg"][] | null;
            willContinue?: boolean | null;
        };
        Native_FunctionResponse: {
            id?: string | null;
            name?: string | null;
            parts?: components["schemas"]["Native_FunctionResponsePart"][] | null;
            response?: {
                [key: string]: unknown;
            } | null;
            scheduling?: components["schemas"]["Native_FunctionResponseScheduling"] | null;
            willContinue?: boolean | null;
        };
        Native_FunctionResponseBlob: {
            data?: string | null;
            displayName?: string | null;
            mimeType?: string | null;
        };
        Native_FunctionResponseFileData: {
            displayName?: string | null;
            fileUri?: string | null;
            mimeType?: string | null;
        };
        Native_FunctionResponsePart: {
            fileData?: components["schemas"]["Native_FunctionResponseFileData"] | null;
            inlineData?: components["schemas"]["Native_FunctionResponseBlob"] | null;
        };
        Native_FunctionResponseScheduling: "SCHEDULING_UNSPECIFIED" | "SILENT" | "WHEN_IDLE" | "INTERRUPT";
        Native_GenerationConfigRoutingConfig: {
            autoMode?: components["schemas"]["Native_GenerationConfigRoutingConfigAutoRoutingMode"] | null;
            manualMode?: components["schemas"]["Native_GenerationConfigRoutingConfigManualRoutingMode"] | null;
        };
        Native_GenerationConfigRoutingConfigAutoRoutingMode: {
            modelRoutingPreference?: ("UNKNOWN" | "PRIORITIZE_QUALITY" | "BALANCED" | "PRIORITIZE_COST") | null;
        };
        Native_GenerationConfigRoutingConfigManualRoutingMode: {
            modelName?: string | null;
        };
        Native_ImageConfigImageOutputOptions: {
            compressionQuality?: number | null;
            mimeType?: string | null;
        };
        Native_ImageResponseFormat: {
            aspectRatio?: components["schemas"]["Native_AspectRatio"] | null;
            delivery?: components["schemas"]["Native_Delivery"] | null;
            imageSize?: components["schemas"]["Native_ImageSize"] | null;
            mimeType?: string | null;
        };
        Native_ImageSize: "IMAGE_SIZE_UNSPECIFIED" | "IMAGE_SIZE_FIVE_TWELVE" | "IMAGE_SIZE_ONE_K" | "IMAGE_SIZE_TWO_K" | "IMAGE_SIZE_FOUR_K";
        Native_Language: "LANGUAGE_UNSPECIFIED" | "PYTHON";
        Native_LanguageAuto: Record<string, never>;
        Native_LanguageHints: {
            languageCodes?: string[] | null;
        };
        Native_MediaProcessing: "MEDIA_PROCESSING_UNSPECIFIED" | "STATIC" | "AGENTIC";
        Native_MediaResolution: "MEDIA_RESOLUTION_UNSPECIFIED" | "MEDIA_RESOLUTION_LOW" | "MEDIA_RESOLUTION_MEDIUM" | "MEDIA_RESOLUTION_HIGH";
        Native_Modality: "MODALITY_UNSPECIFIED" | "TEXT" | "IMAGE" | "AUDIO" | "VIDEO";
        Native_ModelSelectionConfig: {
            featureSelectionPreference?: components["schemas"]["Native_FeatureSelectionPreference"] | null;
        };
        Native_MultiSpeakerVoiceConfig: {
            speakerVoiceConfigs?: components["schemas"]["Native_SpeakerVoiceConfig"][] | null;
        };
        Native_Outcome: "OUTCOME_UNSPECIFIED" | "OUTCOME_OK" | "OUTCOME_FAILED" | "OUTCOME_DEADLINE_EXCEEDED";
        Native_Part: {
            audioTranscription?: components["schemas"]["Native_Transcription"] | null;
            codeExecutionResult?: components["schemas"]["Native_CodeExecutionResult"] | null;
            executableCode?: components["schemas"]["Native_ExecutableCode"] | null;
            functionCall?: components["schemas"]["Native_FunctionCall"] | null;
            functionResponse?: components["schemas"]["Native_FunctionResponse"] | null;
            inlineData?: components["schemas"]["Native_Blob"] | null;
            mediaProcessing?: components["schemas"]["Native_MediaProcessing"] | null;
            mediaResolution?: components["schemas"]["Native_PartMediaResolution"] | null;
            partMetadata?: {
                [key: string]: unknown;
            } | null;
            speechMetadata?: components["schemas"]["Native_SpeechMetadata"] | null;
            text?: string | null;
            thought?: boolean | null;
            thoughtSignature?: string | null;
            toolCall?: components["schemas"]["Native_ToolCall"] | null;
            toolResponse?: components["schemas"]["Native_ToolResponse"] | null;
            videoMetadata?: components["schemas"]["Native_VideoMetadata"] | null;
        };
        Native_PartialArg: {
            boolValue?: boolean | null;
            jsonPath?: string | null;
            nullValue?: "NULL_VALUE" | null;
            numberValue?: number | null;
            stringValue?: string | null;
            willContinue?: boolean | null;
        };
        Native_PartMediaResolution: {
            level?: components["schemas"]["Native_PartMediaResolutionLevel"] | null;
            numTokens?: number | null;
        };
        Native_PartMediaResolutionLevel: "MEDIA_RESOLUTION_UNSPECIFIED" | "MEDIA_RESOLUTION_LOW" | "MEDIA_RESOLUTION_MEDIUM" | "MEDIA_RESOLUTION_HIGH" | "MEDIA_RESOLUTION_ULTRA_HIGH";
        Native_PrebuiltVoiceConfig: {
            voiceName?: string | null;
        };
        Native_ProminentPeople: "PROMINENT_PEOPLE_UNSPECIFIED" | "ALLOW_PROMINENT_PEOPLE" | "BLOCK_PROMINENT_PEOPLE";
        Native_ReplicatedVoiceConfig: {
            consentAudio?: string | null;
            mimeType?: string | null;
            voiceConsentSignature?: components["schemas"]["Native_VoiceConsentSignature"] | null;
            voiceSampleAudio?: string | null;
        };
        Native_ResponseFormat: {
            audio?: components["schemas"]["Native_AudioResponseFormat"] | null;
            image?: components["schemas"]["Native_ImageResponseFormat"] | null;
            text?: components["schemas"]["Native_TextResponseFormat"] | null;
            video?: components["schemas"]["Native_VideoResponseFormat"] | null;
        };
        Native_Schema: {
            additionalProperties?: unknown | null;
            anyOf?: components["schemas"]["Native_Schema"][] | null;
            default?: unknown | null;
            defs?: {
                [key: string]: components["schemas"]["Native_Schema"];
            } | null;
            description?: string | null;
            enum?: string[] | null;
            example?: unknown | null;
            format?: string | null;
            items?: components["schemas"]["Native_Schema"] | null;
            maximum?: number | null;
            maxItems?: number | null;
            maxLength?: number | null;
            maxProperties?: number | null;
            minimum?: number | null;
            minItems?: number | null;
            minLength?: number | null;
            minProperties?: number | null;
            nullable?: boolean | null;
            pattern?: string | null;
            properties?: {
                [key: string]: components["schemas"]["Native_Schema"];
            } | null;
            propertyOrdering?: string[] | null;
            ref?: string | null;
            required?: string[] | null;
            title?: string | null;
            type?: components["schemas"]["Native_Type"] | null;
        };
        Native_SpeakerVoiceConfig: {
            speaker?: string | null;
            voiceConfig?: components["schemas"]["Native_VoiceConfig"] | null;
        };
        Native_SpeechConfig: {
            languageCode?: string | null;
            multiSpeakerVoiceConfig?: components["schemas"]["Native_MultiSpeakerVoiceConfig"] | null;
            voiceConfig?: components["schemas"]["Native_VoiceConfig"] | null;
        };
        Native_SpeechMetadata: {
            speaker?: string | null;
            style?: string | null;
        };
        Native_TextResponseFormat: {
            mimeType?: string | null;
            schema?: unknown | null;
        };
        Native_ThinkingConfig: {
            includeThoughts?: boolean | null;
            thinkingBudget?: number | null;
            thinkingLevel?: components["schemas"]["Native_ThinkingLevel"] | null;
        };
        Native_ThinkingLevel: "THINKING_LEVEL_UNSPECIFIED" | "MINIMAL" | "LOW" | "MEDIUM" | "HIGH";
        Native_ToolCall: {
            args?: {
                [key: string]: unknown;
            } | null;
            id?: string | null;
            toolType?: components["schemas"]["Native_ToolType"] | null;
        };
        Native_ToolResponse: {
            id?: string | null;
            response?: {
                [key: string]: unknown;
            } | null;
            toolType?: components["schemas"]["Native_ToolType"] | null;
        };
        Native_ToolType: "TOOL_TYPE_UNSPECIFIED" | "GOOGLE_SEARCH_WEB" | "GOOGLE_SEARCH_IMAGE" | "URL_CONTEXT" | "GOOGLE_MAPS" | "FILE_SEARCH" | "MEDIA_PROCESSING";
        Native_Transcription: {
            endOffset?: string | null;
            finished?: boolean | null;
            languageCode?: string | null;
            speakerLabel?: string | null;
            startOffset?: string | null;
            text?: string | null;
            words?: components["schemas"]["Native_WordInfo"][] | null;
        };
        Native_TranslationConfig: {
            echoTargetLanguage?: boolean | null;
            targetLanguageCode?: string | null;
        };
        Native_Type: "TYPE_UNSPECIFIED" | "STRING" | "NUMBER" | "INTEGER" | "BOOLEAN" | "ARRAY" | "OBJECT" | "NULL";
        Native_VideoMetadata: {
            endOffset?: string | null;
            fps?: number | null;
            startOffset?: string | null;
        };
        Native_VideoResponseFormat: {
            aspectRatio?: components["schemas"]["Native_AspectRatio"] | null;
            delivery?: components["schemas"]["Native_Delivery"] | null;
            duration?: string | null;
            gcsUri?: string | null;
            resolution?: string | null;
        };
        Native_VoiceConfig: {
            prebuiltVoiceConfig?: components["schemas"]["Native_PrebuiltVoiceConfig"] | null;
            replicatedVoiceConfig?: components["schemas"]["Native_ReplicatedVoiceConfig"] | null;
            voice?: string | null;
        };
        Native_VoiceConsentSignature: {
            signature?: string | null;
        };
        Native_WordInfo: {
            endOffset?: string | null;
            startOffset?: string | null;
            word?: string | null;
        };
        NativeContent: {
            parts: components["schemas"]["Native_Part"][];
            role?: string | null;
        };
        NativeGenerationConfig: {
            audioTimestamp?: boolean | null;
            audioTranscriptionConfig?: components["schemas"]["Native_AudioTranscriptionConfig"] | null;
            candidateCount?: number | null;
            enableAffectiveDialog?: boolean | null;
            enableEnhancedCivicAnswers?: boolean | null;
            frequencyPenalty?: number | null;
            imageConfig?: components["schemas"]["NativeImageConfig"] | null;
            logprobs?: number | null;
            maxOutputTokens?: number | null;
            mediaResolution?: components["schemas"]["Native_MediaResolution"] | null;
            modelSelectionConfig?: components["schemas"]["Native_ModelSelectionConfig"] | null;
            presencePenalty?: number | null;
            responseFormat?: components["schemas"]["Native_ResponseFormat"][] | null;
            responseJsonSchema?: unknown | null;
            responseLogprobs?: boolean | null;
            responseMimeType?: string | null;
            responseModalities?: components["schemas"]["Native_Modality"][] | null;
            responseSchema?: components["schemas"]["Native_Schema"] | null;
            routingConfig?: components["schemas"]["Native_GenerationConfigRoutingConfig"] | null;
            seed?: number | null;
            speechConfig?: components["schemas"]["Native_SpeechConfig"] | null;
            stopSequences?: string[] | null;
            temperature?: number | null;
            thinkingConfig?: components["schemas"]["Native_ThinkingConfig"] | null;
            topK?: number | null;
            topP?: number | null;
            translationConfig?: components["schemas"]["Native_TranslationConfig"] | null;
        };
        NativeImageConfig: {
            aspectRatio?: string | null;
            imageOutputOptions?: components["schemas"]["Native_ImageConfigImageOutputOptions"] | null;
            imageSize?: string | null;
            outputCompressionQuality?: number | null;
            outputMimeType?: string | null;
            personGeneration?: string | null;
            prominentPeople?: components["schemas"]["Native_ProminentPeople"] | null;
        };
        NativeRequest: {
            contents: components["schemas"]["NativeContent"][];
            generationConfig?: components["schemas"]["NativeGenerationConfig"];
            model: "google/gemini-3.1-flash-image";
            stream?: boolean | null;
            user?: string;
        };
        Output_ChatCompletionMessageCustomToolCall: {
            custom: {
                input: string;
                name: string;
            };
            id: string;
            type: "custom";
        };
        Output_ChatCompletionMessageToolCall: {
            function: {
                arguments: string;
                name: string;
            };
            id: string;
            type: "function";
        };
        Output_ChatCompletionMessageToolCallChunk: {
            function?: {
                arguments?: string;
                name?: string;
            };
            id?: string;
            index: number;
            type?: "function";
        };
        Output_ChatCompletionMessageToolCalls: (components["schemas"]["Output_ChatCompletionMessageToolCall"] | components["schemas"]["Output_ChatCompletionMessageCustomToolCall"])[];
        Output_ChatCompletionModeration: {
            input: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
            output: components["schemas"]["Output_ChatCompletionModerationResults"] | components["schemas"]["Output_ChatCompletionModerationError"];
        };
        Output_ChatCompletionModerationError: {
            code: string;
            message: string;
            type: "error";
        };
        Output_ChatCompletionModerationResults: {
            model: string;
            results: components["schemas"]["Output_ModerationResultBody"][];
            type: "moderation_results";
        };
        Output_ChatCompletionResponseMessage: {
            annotations?: {
                type: "url_citation";
                url_citation: {
                    end_index: number;
                    start_index: number;
                    title: string;
                    url: string;
                };
            }[];
            audio?: {
                data: string;
                expires_at: number;
                id: string;
                transcript: string;
            } | null;
            content: string | null;
            function_call?: {
                arguments: string;
                name: string;
            } | null;
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role: "assistant";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCalls"] | null;
        };
        Output_ChatCompletionStreamResponseDelta: {
            content?: string | null;
            function_call?: {
                arguments?: string;
                name?: string;
            };
            images?: {
                image_url: {
                    url: string;
                };
                type: "image_url";
            }[];
            reasoning?: string | null;
            reasoning_details?: {
                data?: string;
                format?: string;
                id?: string;
                index: number;
                signature?: string;
                text?: string;
                type: string;
            }[];
            refusal?: string | null;
            role?: "developer" | "system" | "user" | "assistant" | "tool";
            tool_calls?: components["schemas"]["Output_ChatCompletionMessageToolCallChunk"][];
        };
        Output_ChatCompletionTokenLogprob: {
            bytes: number[] | null;
            logprob: number;
            token: string;
            top_logprobs: {
                bytes: number[] | null;
                logprob: number;
                token: string;
            }[];
        };
        Output_CompletionUsage: {
            completion_tokens: number;
            completion_tokens_details?: {
                accepted_prediction_tokens?: number;
                audio_tokens?: number;
                image_tokens?: number;
                reasoning_tokens?: number;
                rejected_prediction_tokens?: number;
                text_tokens?: number;
            };
            prompt_tokens: number;
            prompt_tokens_details?: {
                audio_tokens?: number;
                cache_write_tokens?: number;
                cached_tokens?: number;
                image_tokens?: number;
                text_tokens?: number;
                video_tokens?: number;
            };
            total_tokens: number;
        };
        Output_CreateChatCompletionResponse: {
            choices: {
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                message: components["schemas"]["Output_ChatCompletionResponseMessage"];
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            metadata?: components["schemas"]["Output_Metadata"];
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            object: "chat.completion";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"];
        };
        Output_CreateChatCompletionStreamResponse: {
            choices: {
                delta: components["schemas"]["Output_ChatCompletionStreamResponseDelta"];
                finish_reason: "stop" | "length" | "tool_calls" | "content_filter" | "function_call" | null | "no_content" | "error";
                index: number;
                logprobs?: {
                    content: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                    refusal: components["schemas"]["Output_ChatCompletionTokenLogprob"][] | null;
                } | null;
                native_finish_reason?: string | null;
            }[];
            created: number;
            id: string;
            model: string;
            moderation?: components["schemas"]["Output_ChatCompletionModeration"] | null;
            obfuscation?: string;
            object: "chat.completion.chunk";
            service_tier?: components["schemas"]["Output_ServiceTier"];
            system_fingerprint?: string | null;
            usage?: components["schemas"]["Output_CompletionUsage"] | null;
        };
        Output_Metadata: {
            [key: string]: string;
        } | null;
        Output_ModerationInputType: "text" | "image";
        Output_ModerationResultBody: {
            categories: {
                [key: string]: boolean;
            };
            category_applied_input_types: {
                [key: string]: components["schemas"]["Output_ModerationInputType"][];
            };
            category_scores: {
                [key: string]: number;
            };
            flagged: boolean;
            model: string;
            type: "moderation_result";
        };
        Output_ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        ParallelToolCalls: boolean;
        PredictionContent: {
            content: string | components["schemas"]["ChatCompletionRequestMessageContentPartText"][];
            type: "content";
        };
        PromptCacheBreakpointParam: {
            mode: "explicit";
        };
        PromptCacheModeEnum: "implicit" | "explicit";
        PromptCacheOptionsParam: {
            mode?: components["schemas"]["PromptCacheModeEnum"];
            ttl?: components["schemas"]["PromptCacheTTLEnum"];
        };
        PromptCacheTTLEnum: "30m";
        ReasoningEffort: ("none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max") | null;
        ResponseFormatJsonObject: {
            type: "json_object";
        };
        ResponseFormatJsonSchema: {
            json_schema: {
                name: string;
                schema?: components["schemas"]["ResponseFormatJsonSchemaSchema"];
                strict?: boolean | null;
            };
            type: "json_schema";
        };
        ResponseFormatJsonSchemaSchema: {
            [key: string]: unknown;
        };
        ResponseFormatText: {
            type: "text";
        };
        ServiceTier: ("auto" | "default" | "flex" | "scale" | "priority" | "fast") | null;
        StopConfiguration: ((string | null) | string[]) | null;
        Verbosity: ("low" | "medium" | "high") | null;
        WebSearchContextSize: "low" | "medium" | "high";
        WebSearchLocation: {
            city?: string;
            country?: string;
            region?: string;
            timezone?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare module "@lovable.dev/ai-gateway" {
  interface GeneratedModelsBySurface {
    "chat-completions": "google/gemini-2.5-flash" | "google/gemini-2.5-flash-image" | "google/gemini-2.5-flash-lite" | "google/gemini-2.5-pro" | "google/gemini-3-flash-preview" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-image-preview" | "google/gemini-3.1-flash-lite" | "google/gemini-3.1-pro-preview" | "google/gemini-3.5-flash" | "google/gemini-3.7-flash" | "google/gemini-3.8-flash" | "openai/chat-latest" | "openai/gpt-5" | "openai/gpt-5-mini" | "openai/gpt-5-nano" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.5" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "responses": "openai/chat-latest" | "openai/gpt-5" | "openai/gpt-5-mini" | "openai/gpt-5-nano" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.4-pro" | "openai/gpt-5.5" | "openai/gpt-5.5-pro" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "messages": never;
    "interactions": never;
    "image-generation": "google/gemini-2.5-flash-image" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-image-preview" | "google/gemini-3.1-flash-lite-image" | "google/gemini-nano-banana-3" | "openai/gpt-image-2";
    "image-edit": "openai/gpt-image-2";
    "embeddings": "google/gemini-embedding-001" | "google/gemini-embedding-2" | "openai/text-embedding-3-large" | "openai/text-embedding-3-small";
    "speech": "google/gemini-2.5-flash-lite-preview-tts" | "google/gemini-2.5-flash-tts" | "google/gemini-2.5-pro-tts" | "google/gemini-3.1-flash-tts-preview" | "openai/gpt-4o-mini-tts";
    "transcription": "google/gemini-3.5-transcribe" | "openai/gpt-4o-mini-transcribe" | "openai/gpt-4o-transcribe";
    "music": never;
    "videos": "google/gemini-omni-1.1-flash" | "google/veo-3.1" | "google/veo-3.1-fast" | "google/veo-3.1-lite";
    "systemone": never;
    "live": never;
  }
  interface ModelDeprecations {
    "google/gemini-2.5-flash-image": { replacedBy: "google/gemini-3-pro-image" };
    "google/gemini-2.5-flash-lite-preview-tts": { replacedBy: "google/gemini-2.5-flash-tts" };
    "google/gemini-3.1-flash-image": Record<string, never>;
    "google/gemini-3.5-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-3.7-flash": { replacedBy: "google/gemini-3.8-flash" };
    "openai/gpt-4o-mini-transcribe": Record<string, never>;
    "openai/gpt-4o-mini-tts": Record<string, never>;
    "openai/gpt-4o-transcribe": Record<string, never>;
    "openai/gpt-5.2": { replacedBy: "openai/gpt-5.6-sol" };
    "openai/gpt-5.4-nano": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-5.4-pro": { replacedBy: "openai/gpt-5.5-pro" };
  }
  interface ModelRetirements {
    "anthropic/claude-haiku-4-5": { replacedBy: "anthropic/claude-haiku-5-5" };
    "anthropic/claude-haiku-4-5-20251001": { replacedBy: "anthropic/claude-haiku-5-5" };
    "google/gemini-2.5-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-2.5-flash-image-preview": { replacedBy: "google/gemini-2.5-flash-image" };
    "google/gemini-2.5-flash-lite": { replacedBy: "google/gemini-3.1-flash-lite" };
    "google/gemini-2.5-pro": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-3-pro-image-preview": { replacedBy: "google/gemini-3-pro-image" };
    "google/gemini-3-pro-preview": { replacedBy: "google/gemini-3.1-pro-preview" };
    "google/gemini-3.1-flash-image-preview": { replacedBy: "google/gemini-3.1-flash-image" };
    "google/gemini-3.1-flash-lite-preview": { replacedBy: "google/gemini-3.1-flash-lite" };
    "google/gemini-3.6-flash": { replacedBy: "google/gemini-3.8-flash" };
    "google/gemini-embedding-2-preview": { replacedBy: "google/gemini-embedding-2" };
    "openai/gpt-5": { replacedBy: "openai/gpt-6-sol" };
    "openai/gpt-5-mini": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-5-nano": { replacedBy: "openai/gpt-6-luna" };
    "openai/gpt-image-1-mini": { replacedBy: "openai/gpt-image-2.5-flare" };
  }
  interface ChatFieldsByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-lite; name that model. */
    "google/gemini-2.5-flash-lite": ModelContract_aa393677798a6e79.components["schemas"]["ChatRequest"];
  }
  interface ChatResponseByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-lite; name that model. */
    "google/gemini-2.5-flash-lite": ModelContract_aa393677798a6e79.components["schemas"]["ChatResponse"];
  }
  interface ChatEventByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-lite; name that model. */
    "google/gemini-2.5-flash-lite": ModelContract_aa393677798a6e79.components["schemas"]["ChatEvent"];
  }
  interface ChatFieldsByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-flash": ModelContract_cd62f9d5ea30935d.components["schemas"]["ChatRequest"];
  }
  interface ChatResponseByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-flash": ModelContract_cd62f9d5ea30935d.components["schemas"]["ChatResponse"];
  }
  interface ChatEventByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-flash": ModelContract_cd62f9d5ea30935d.components["schemas"]["ChatEvent"];
  }
  interface ChatFieldsByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-pro": ModelContract_962e7b87ec69a9e3.components["schemas"]["ChatRequest"];
  }
  interface ChatResponseByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-pro": ModelContract_962e7b87ec69a9e3.components["schemas"]["ChatResponse"];
  }
  interface ChatEventByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.8-flash; name that model. */
    "google/gemini-2.5-pro": ModelContract_962e7b87ec69a9e3.components["schemas"]["ChatEvent"];
  }
  interface ChatFieldsByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ChatRequest"];
  }
  interface ImageFieldsByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ImageRequest"];
  }
  interface ChatResponseByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ChatResponse"];
  }
  interface ImageResponseByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ImageResponse"];
  }
  interface ChatEventByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ChatEvent"];
  }
  interface ImageEventByModel {
    /** @deprecated Retired. The gateway answers with google/gemini-3.1-flash-image; name that model. */
    "google/gemini-3.1-flash-image-preview": ModelContract_2912e3c8d0d36fbc.components["schemas"]["ImageEvent"];
  }
}
