import webpush from 'web-push'
import { config } from '../config'

type PushSubscription = {
  endpoint: string
  expirationTime?: number | null
  keys: {
    p256dh: string
    auth: string
  }
}

type PushPayload = {
  title: string
  body: string
  url: string
}

export async function sendPushNotification(
  subscription: PushSubscription,
  payload: PushPayload
) {
  if (
    !config.vapidPublicKey ||
    !config.vapidPrivateKey ||
    !config.vapidSubject
  ) {
    throw new Error('VAPID environment variables are not configured.')
  }

  webpush.setVapidDetails(
    config.vapidSubject,
    config.vapidPublicKey,
    config.vapidPrivateKey
  )

  return webpush.sendNotification(
    subscription,
    JSON.stringify(payload)
  )
}