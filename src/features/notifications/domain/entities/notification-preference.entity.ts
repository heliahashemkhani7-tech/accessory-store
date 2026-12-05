export type NotificationPreferenceEntity = {
  id: string;
  userId: string;
  orderUpdates: boolean;
  paymentUpdates: boolean;
  shippingUpdates: boolean;
  promotions: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type UpdateNotificationPreferencesInput = {
  orderUpdates?: boolean;
  paymentUpdates?: boolean;
  shippingUpdates?: boolean;
  promotions?: boolean;
};