// Future integration contracts. No provider, checkout or payment processing is active.
export const PAYMENT_ENABLED = false;
export const PAYMENT_STATUSES = ['pending', 'completed', 'failed', 'refunded'];
export const SUBSCRIPTION_PLANS = [];
export const EMPTY_ENTITLEMENTS = Object.freeze([]);
export const disabledPaymentProvider = Object.freeze({
  name: 'disabled',
  async checkout() { throw new Error('Payment integration not activated.'); },
});
// Future transaction records carry id, userId, provider, status, amountMinor,
// currency and createdAt. Subscription records carry planId, status and periodEnd.
