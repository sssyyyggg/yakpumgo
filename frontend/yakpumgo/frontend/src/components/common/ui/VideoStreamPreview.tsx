import { useEffect, useMemo, useRef, useState } from 'react'
import { ImageWithFallback } from '@/components/common/figma/ImageWithFallback'

export interface VideoStreamPreviewProps {
  streamUrl?: string
  width?: number
  height?: number
  className?: string
}

export function VideoStreamPreview({ streamUrl, width = 160, height = 120, className }: VideoStreamPreviewProps) {
  const envBaseUrl =
    (import.meta.env.VITE_BARCODE_WS_UR as string | undefined) ??
    (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) ??
    ''
  const baseUrl = streamUrl ?? envBaseUrl
  const [visible, setVisible] = useState(true)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<'connecting' | 'open' | 'reconnecting' | 'closed'>('closed')
  const socketRef = useRef<WebSocket | null>(null)
  const retryTimerRef = useRef<number | null>(null)
  const retryCountRef = useRef(0)
  const currentUrlRef = useRef<string | null>(null)
  const pendingRevokeRef = useRef<string | null>(null)

  const wsUrl = useMemo(() => {
    const trimmed = baseUrl.trim()
    if (!trimmed) return ''
    const noTrailingSlash = trimmed.replace(/\/+$/, '')
    if (noTrailingSlash.startsWith('ws://') || noTrailingSlash.startsWith('wss://')) {
      return /\/video$/.test(noTrailingSlash) ? noTrailingSlash : `${noTrailingSlash}/video`
    }
    if (noTrailingSlash.startsWith('http://')) {
      return `ws://${noTrailingSlash.slice('http://'.length)}/video`
    }
    if (noTrailingSlash.startsWith('https://')) {
      return `wss://${noTrailingSlash.slice('https://'.length)}/video`
    }
    return noTrailingSlash
  }, [baseUrl])

  useEffect(() => {
    const clearRetryTimer = () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current)
        retryTimerRef.current = null
      }
    }

    const cleanupSocket = () => {
      if (socketRef.current) {
        socketRef.current.close()
        socketRef.current = null
      }
    }

    const scheduleReconnect = () => {
      if (!wsUrl || !visible) return
      clearRetryTimer()
      setStatus('reconnecting')
      retryCountRef.current = Math.min(retryCountRef.current + 1, 5)
      const delayMs = Math.min(1000 * 2 ** (retryCountRef.current - 1), 8000)
      retryTimerRef.current = window.setTimeout(() => {
        connect()
      }, delayMs)
    }

    const connect = () => {
      if (!wsUrl || !visible) return
      cleanupSocket()
      setStatus('connecting')

      const socket = new WebSocket(wsUrl)
      socket.binaryType = 'blob'
      socketRef.current = socket

      socket.onopen = () => {
        setStatus('open')
        retryCountRef.current = 0
      }

      socket.onmessage = (event) => {
        const blob = event.data instanceof Blob ? event.data : new Blob([event.data], { type: 'image/jpeg' })
        const nextUrl = URL.createObjectURL(blob)
        pendingRevokeRef.current = currentUrlRef.current
        currentUrlRef.current = nextUrl
        setImageUrl(nextUrl)
      }

      socket.onerror = () => {
        socket.close()
      }

      socket.onclose = () => {
        if (!visible) {
          setStatus('closed')
          setImageUrl(null)
          return
        }
        scheduleReconnect()
      }
    }

    if (!wsUrl || !visible) {
      clearRetryTimer()
      cleanupSocket()
      setStatus('closed')
      setImageUrl(null)
      return
    }

    connect()

    return () => {
      clearRetryTimer()
      cleanupSocket()
      setStatus('closed')
      setImageUrl(null)
    }
  }, [wsUrl, visible])

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current)
      if (socketRef.current) socketRef.current.close()
      if (pendingRevokeRef.current) URL.revokeObjectURL(pendingRevokeRef.current)
      if (currentUrlRef.current) URL.revokeObjectURL(currentUrlRef.current)
      socketRef.current = null
      retryTimerRef.current = null
      retryCountRef.current = 0
      pendingRevokeRef.current = null
      currentUrlRef.current = null
    }
  }, [])

  if (!wsUrl) return null

  return visible ? (
    <div className={`flex-shrink-0 ${className ?? ''}`}>
      <div className="relative border rounded overflow-hidden bg-black" style={{ width, height }}>
        {imageUrl && status === 'open' ? (
          <img
            src={imageUrl}
            alt="카메라 프리뷰"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onLoad={() => {
              if (pendingRevokeRef.current) {
                URL.revokeObjectURL(pendingRevokeRef.current)
                pendingRevokeRef.current = null
              }
            }}
          />
        ) : (
          <ImageWithFallback
            src=""
            alt="카메라 프리뷰"
            style={{ width: '100%', height: '100%', objectFit: 'cover', backgroundColor: 'black' }}
          />
        )}
        <div
          className={`absolute top-1 left-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
            status === 'open'
              ? 'bg-emerald-600 text-white'
              : status === 'reconnecting'
                ? 'bg-amber-500 text-white'
                : status === 'connecting'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-500 text-white'
          }`}
          aria-label={`stream-status-${status}`}
        >
          {status === 'open'
            ? '연결됨'
            : status === 'reconnecting'
              ? '재연결 중'
              : status === 'connecting'
                ? '연결 중'
                : '연결 끊김'}
        </div>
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
