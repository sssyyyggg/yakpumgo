import React, { useState } from 'react'
import { ImageWithFallback } from '@/components/common/figma/ImageWithFallback'

export interface VideoStreamPreviewProps {
  streamUrl?: string
  width?: number
  height?: number
  className?: string
}

export function VideoStreamPreview({ streamUrl, width = 160, height = 120, className }: VideoStreamPreviewProps) {
  const url = streamUrl ?? (import.meta.env.VITE_VIDEO_STREAM_URL as string | undefined) ?? ''
  const [visible, setVisible] = useState(true)

  if (!url) return null

  return visible ? (
    <div className={`flex-shrink-0 ${className ?? ''}`}>
      <div className="relative border rounded overflow-hidden" style={{ width, height }}>
        <ImageWithFallback
          src={url}
          alt="카메라 미리보기"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <button
          onClick={() => setVisible(false)}
          className="absolute top-1 right-1 bg-black/40 text-white text-xs px-2 py-1 rounded"
          aria-label="Hide preview"
        >
          숨기기
        </button>
      </div>
    </div>
  ) : (
    <button onClick={() => setVisible(true)} className={`px-3 py-1 text-sm bg-gray-100 rounded ${className ?? ''}`}>
      미리보기 표시
    </button>
  )
}

export default VideoStreamPreview
