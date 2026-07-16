import { tool, type Tool } from 'ai'
import { z } from 'zod'

type ScavioTools = 'search'

interface ScavioOrganicResult {
  title: string
  link: string
  snippet: string
}

interface ScavioSearchResponse {
  organic_results?: ScavioOrganicResult[]
  error?: string
}

export const scavioTools = (
  { apiKey }: { apiKey: string },
  config?: {
    excludeTools?: ScavioTools[]
  }
): Partial<Record<ScavioTools, Tool>> => {
  const tools: Partial<Record<ScavioTools, Tool>> = {
    search: tool({
      description:
        'Search the web with Google via the Scavio API and get real-time organic results with titles, links, and snippets',
      parameters: z.object({
        query: z
          .string()
          .describe('The search query to find information about'),
        gl: z
          .string()
          .optional()
          .describe(
            'Two-letter country code to localize results, e.g. "us" or "de"'
          ),
        hl: z
          .string()
          .optional()
          .describe('Two-letter language code for results, e.g. "en" or "es"'),
      }),
      execute: async ({ query, gl, hl }) => {
        try {
          const response = await fetch('https://api.scavio.dev/api/v2/google', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query, gl, hl }),
          })

          if (!response.ok) {
            return {
              error: `Scavio API error ${response.status}: ${await response.text()}`,
            } as ScavioSearchResponse
          }

          return (await response.json()) as ScavioSearchResponse
        } catch (error) {
          return { error: String(error) } as ScavioSearchResponse
        }
      },
    }),
  }

  for (const toolName in tools) {
    if (config?.excludeTools?.includes(toolName as ScavioTools)) {
      delete tools[toolName as ScavioTools]
    }
  }

  return tools
}
