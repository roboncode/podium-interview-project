"use client"

import { Check, Copy, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface MessageActionsProps {
  content: string
  variant: 'user' | 'assistant'
  className?: string
}

export function MessageActions({ content, variant, className }: MessageActionsProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleVoice = () => {
    // Placeholder for Mastra voice integration
    console.log('Voice feature not yet implemented')
  }

  return (
    <div
      className={cn(
        "flex h-6 items-center gap-1",
        variant === 'user' && "justify-end",
        className
      )}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        className={cn(
          "h-6 w-6 text-muted-foreground hover:text-foreground",
          variant === 'user' && "opacity-0 group-hover:opacity-100 transition-opacity"
        )}
        onClick={handleCopy}
        aria-label={copied ? 'Copied' : 'Copy message'}
      >
        {copied ? (
          <Check className="h-3.5! w-3.5!" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5! w-3.5!" aria-hidden="true" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        className={cn(
          "h-6 w-6 text-muted-foreground hover:text-foreground",
          variant === 'user' && "opacity-0 group-hover:opacity-100 transition-opacity"
        )}
        onClick={handleVoice}
        aria-label="Read aloud"
      >
        <Volume2 className="h-3.5! w-3.5!" aria-hidden="true" />
      </Button>
    </div>
  )
}
