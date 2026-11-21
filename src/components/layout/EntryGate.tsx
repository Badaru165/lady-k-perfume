import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const SEEN_KEY = 'ladyk-entered'

// Runs once, when the site first opens in a tab. If the visitor opened the main
// address and isn't signed in, it sends them to the login page.
// After that first moment, it never interferes, so guests can browse freely,
// and a shared link to a product still opens that product.
function EntryGate() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    let alreadyEntered = false

    try {
      alreadyEntered = sessionStorage.getItem(SEEN_KEY) === '1'
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      // Storage is blocked: treat every load as the first one.
    }

    if (alreadyEntered) return

    if (pathname === '/' && !user) {
      navigate('/login', { replace: true })
    }
    // This is meant to run only once, when the site opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}

export default EntryGate