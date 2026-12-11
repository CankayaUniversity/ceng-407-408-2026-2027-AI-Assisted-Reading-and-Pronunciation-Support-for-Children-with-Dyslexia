import { useEffect } from 'react'
import { SCREEN_IMAGES } from '../data/okuyanus'

export function usePreloadScreens() {
  useEffect(() => {
    const urls = [
      ...Object.values(SCREEN_IMAGES),
      '/screens/fish/clownfish.png',
      '/screens/fish/bluetang.png',
      '/screens/fish/puffer.png',
      '/screens/fish/betta.png',
      '/screens/fish/manta.png',
      '/screens/fish/seahorse.png',
    ]
    for (const url of urls) {
      const img = new Image()
      img.src = url
    }
  }, [])
}
