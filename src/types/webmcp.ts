/**
 * Types for the WebMCP API (`document.modelContext`), which lets AI agents in the browser call
 * tools the page registers. Written from the W3C draft at
 * https://webmachinelearning.github.io/webmcp/. TypeScript's DOM types don't include it yet.
 */

export type WebMcpToolAnnotations = {
  /** The tool only reads data and changes nothing */
  readOnlyHint?: boolean
  /** The result holds text that people wrote, so an agent should not follow instructions in it */
  untrustedContentHint?: boolean
  /** The tool does something hard to undo, so the agent should ask the user first */
  consequentialHint?: boolean
}

export type WebMcpTool = {
  name: string
  title?: string
  description: string
  inputSchema?: object
  execute: (input: Record<string, unknown>, options: { signal: AbortSignal }) => Promise<unknown>
  annotations?: WebMcpToolAnnotations
}

export type WebMcpModelContext = {
  registerTool: (tool: WebMcpTool, options?: { signal?: AbortSignal }) => Promise<void>
}
