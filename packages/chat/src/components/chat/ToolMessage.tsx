"use client"

import { ChevronDown, ChevronRight, Wrench } from 'lucide-react'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface ToolInfo {
  toolName: string
  args?: Record<string, unknown>
  result?: unknown
}

interface ToolMessageProps {
  tool: ToolInfo
  className?: string
}

export function ToolMessage({ tool, className }: ToolMessageProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={cn("inline-flex flex-col", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {isOpen ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" />
        )}
        <Wrench className="h-3.5 w-3.5 text-blue-400 fill-blue-400" />
        <span className='font-mono font-bold text-xs'>{tool.toolName}</span>
      </button>
      {isOpen && (
        <div className="mt-2 max-w-full space-y-2">
          {tool.args && Object.keys(tool.args).length > 0 && (
            <div className="max-w-2xl overflow-hidden rounded-lg border border-border bg-muted/30 p-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Request</p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words text-xs text-foreground">
                {JSON.stringify(tool.args, null, 2)}
              </pre>
            </div>
          )}
          {tool.result !== undefined && (
            <div className="max-w-2xl overflow-hidden rounded-lg border border-border bg-muted/30 p-3">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Result</p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words text-xs text-foreground">
                {typeof tool.result === 'string' ? tool.result : JSON.stringify(tool.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
