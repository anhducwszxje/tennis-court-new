const PENDING_FORGOT_PASSWORD_KEY = 'pending-forgot-password';

export const savePendingForgotPasswordPayload = (payload) => {
  const data = {
    ...payload,
    requestedAt: Date.now(),
  };

  sessionStorage.setItem(PENDING_FORGOT_PASSWORD_KEY, JSON.stringify(data));
  return data;
};

export const loadPendingForgotPasswordPayload = () => {
  const raw = sessionStorage.getItem(PENDING_FORGOT_PASSWORD_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.email) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
};

export const clearPendingForgotPasswordPayload = () => {
  sessionStorage.removeItem(PENDING_FORGOT_PASSWORD_KEY);
};

export const markPendingForgotPasswordOtpVerified = (payload) => {
  const data = {
    ...payload,
    otpVerifiedAt: Date.now(),
  };

  sessionStorage.setItem(PENDING_FORGOT_PASSWORD_KEY, JSON.stringify(data));
  return data;
};