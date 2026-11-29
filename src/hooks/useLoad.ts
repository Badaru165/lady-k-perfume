import { useEffect, useState } from 'react'

type LoadState<T> = { data: T | undefined; error: string; loading: boolean }

// Loads something from the server when a page opens.
// Call reload() to load it again (for example after saving a change).
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({
    data: undefined,
    error: '',
    loading: true,
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    load()
      .then((data) => {
        if (active) setState({ data, error: '', loading: false })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            data: undefined,
            error: error instanceof Error ? error.message : 'Something went wrong.',
            loading: false,
          })
        }
      })

    return () => {
      active = false
    }
    // The loader is meant to run when the page opens and on reload() only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])

  return { ...state, reload: () => setVersion((current) => current + 1) }
}