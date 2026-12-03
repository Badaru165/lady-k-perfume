import { api } from '../lib/api'

type PushPublicKeyResponse = {
  publicKey: string
}

type PushSubscriptionResponse = {
  message: string
}

function decodeVapidKey(base64String: string): ArrayBuffer {
  const cleanKey = base64String.trim()

  const padding = '='.repeat((4 - (cleanKey.length % 4)) % 4)
  const base64 = (cleanKey + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const output = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i)
  }

  return output.buffer as ArrayBuffer
}
export function isPushSupported(): boolean {
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

export async function enablePushNotifications(): Promise<string> {
  if (!isPushSupported()) {
    throw new Error(
      'Push notifications are not supported in this browser.',
    )
  }

  if (!window.isSecureContext) {
    throw new Error(
      'Push notifications require a secure HTTPS connection.',
    )
  }

  const permission = await Notification.requestPermission()

  if (permission !== 'granted') {
    throw new Error(
      permission === 'denied'
        ? 'Notifications are blocked. Allow them in your browser settings.'
        : 'Notification permission was not granted.',
    )
  }

  const registration = await navigator.serviceWorker.ready

  const { publicKey } = await api<PushPublicKeyResponse>(
    '/push/public-key',
  )

  let subscription = await registration.pushManager.getSubscription()

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidKey(publicKey),
    })
  }

  const subscriptionData = subscription.toJSON()

  if (
    !subscriptionData.endpoint ||
    !subscriptionData.keys?.p256dh ||
    !subscriptionData.keys?.auth
  ) {
    throw new Error('Could not read your device subscription details.')
  }

  await api<PushSubscriptionResponse>('/push/subscribe', {
    method: 'POST',
    body: subscriptionData,
  })

  return 'Notifications have been enabled on this device.'
}

export async function disablePushNotifications(): Promise<string> {
  if (!isPushSupported()) {
    throw new Error('Push notifications are not supported in this browser.')
  }

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()

  if (!subscription) {
    return 'This device is not currently subscribed.'
  }

  await api<void>('/push/subscribe', {
    method: 'DELETE',
    body: {
      endpoint: subscription.endpoint,
    },
  })

  await subscription.unsubscribe()

  return 'Notifications have been disabled on this device.'
}

export async function getPushNotificationStatus(): Promise<boolean> {
  if (!isPushSupported() || Notification.permission !== 'granted') {
    return false
  }

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()

  return Boolean(subscription)
}