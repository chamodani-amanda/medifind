import { useCallback, useState } from 'react'
import i18n from '../i18n'

// status: idle | requesting | granted | denied | error | manual
export function useGeolocation() {
  const [state, setState] = useState({ status: 'idle', coords: null, label: null })

  const requestDeviceLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'error', coords: null, label: null })
      return
    }

    setState((s) => ({ ...s, status: 'requesting' }))
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: 'granted',
          coords: { lat: position.coords.latitude, lng: position.coords.longitude },
          label: i18n.t('location.yourLocation'),
        })
      },
      () => {
        setState({ status: 'denied', coords: null, label: null })
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  }, [])

  const setManualLocation = useCallback((coords, label) => {
    setState({ status: 'manual', coords, label })
  }, [])

  return { ...state, requestDeviceLocation, setManualLocation }
}
