export function registerOfflineShell() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`, {
      updateViaCache: 'none',
    })
    .catch(error => {
      if (import.meta.env.DEV) {
        console.warn(
          '[AlertaVecinal] No se pudo preparar el uso sin conexión:',
          error?.message,
        )
      }
    })
}