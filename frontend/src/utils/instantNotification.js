export const INSTANT_NOTIFICATION_EVENT = 'app:instant-notification';

export const emitInstantNotification = (payload) => {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent(INSTANT_NOTIFICATION_EVENT, {
      detail: payload || {},
    })
  );
};
