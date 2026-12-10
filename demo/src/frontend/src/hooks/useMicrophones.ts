import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'okuma-dostum.microphone'

/**
 * Lists the audio inputs and remembers the chosen one in localStorage.
 * Browsers only reveal device names after mic permission is granted,
 * so call refresh() once recording has started.
 */
export function useMicrophones() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedId, setSelectedId] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY) ?? '',
  )

  const refresh = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const all = await navigator.mediaDevices.enumerateDevices()
    setDevices(all.filter((d) => d.kind === 'audioinput' && d.deviceId && d.label))
  }, [])

  useEffect(() => {
    if (!navigator.mediaDevices) return
    // setState runs after an await (external device list), not synchronously.
    // oxlint-disable-next-line react/set-state-in-effect
    void refresh()
    navigator.mediaDevices.addEventListener('devicechange', refresh)
    return () => navigator.mediaDevices.removeEventListener('devicechange', refresh)
  }, [refresh])

  const select = useCallback((id: string) => {
    setSelectedId(id)
    if (id) localStorage.setItem(STORAGE_KEY, id)
    else localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { devices, selectedId, select, refresh }
}
