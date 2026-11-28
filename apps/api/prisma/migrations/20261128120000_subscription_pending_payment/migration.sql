-- Direct purchases from the site wait for their first payment without a store.
ALTER TYPE "SubscriptionStatus" ADD VALUE 'PENDING_PAYMENT';
