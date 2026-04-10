const PENDING_REGISTER_KEY = 'pending-register-otp';

export const savePendingRegisterPayload = (payload) => {
  const data = {
    ...payload,
    requestedAt: Date.now(),
  };

  sessionStorage.setItem(PENDING_REGISTER_KEY, JSON.stringify(data));
  return data;
};

export const loadPendingRegisterPayload = () => {
  const raw = sessionStorage.getItem(PENDING_REGISTER_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.username || !parsed?.email || !parsed?.password) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
};

export const clearPendingRegisterPayload = () => {
  sessionStorage.removeItem(PENDING_REGISTER_KEY);
};