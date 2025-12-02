import type { AxiosResponse } from "axios";
import { useMutation, useQuery, useQueryClient } from "react-query";

import { useAxiosClient } from "hooks/use-axios-client";

import {
  NotificationService,
  NotificationServiceQueryKeys,
} from "./notification.service";
import type {
  GetLastTenNotificationSucceedResponse,
  GetNotificationsPayload,
} from "./notification.types";

// Types
type GetRecentNotificationsParam<T> = {
  // Polling interval in seconds
  refetchInvervalSeconds?: number;

  // Use cache before re-fetcing the data delay time in seconds
  staleTimeSeconds?: number;

  // Data selector
  select?: (
    response: AxiosResponse<GetLastTenNotificationSucceedResponse, any>
  ) => T;
};

type GetRecentNotificationsResponse = AxiosResponse<
  GetLastTenNotificationSucceedResponse,
  any
>;

// Hooks
/**
 * Retrieve up to recent-most 10 notifications.
 *
 * @access — GET /getNotification
 */
export const useGetRecentNotifications = <
  T extends any = GetRecentNotificationsResponse
>(
  options?: GetRecentNotificationsParam<T>
) => {
  const { refetchInvervalSeconds, staleTimeSeconds, select } = options;

  const POLL_INTERVAL_SECONDS = 300; // 5 minutes
  const STALE_TIME_SECONDS = 0; // (disabled)

  const axiosClient = useAxiosClient();

  return useQuery(
    [NotificationServiceQueryKeys.getLastTen],
    () => NotificationService.getLastTen(axiosClient),
    {
      select,
      refetchInterval: (refetchInvervalSeconds || POLL_INTERVAL_SECONDS) * 1000,
      staleTime: (staleTimeSeconds || STALE_TIME_SECONDS) * 1000,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    }
  );
};

/**
 * Retrieve many notifications with page and rows options.
 *
 * @access — GET /getNotifications
 */
export const usePaginatedNotifications = (payload: GetNotificationsPayload) => {
  const axiosClient = useAxiosClient();

  return useQuery(
    [NotificationServiceQueryKeys.getAll, payload],
    () => NotificationService.getAll(axiosClient, payload),
    {
      refetchOnWindowFocus: true,
    }
  );
};

/**
 * Mark one notification if the User had read it.
 *
 * @access — POST /readNotification
 */
export const useReadNotification = () => {
  const axiosClient = useAxiosClient();
  const queryClient = useQueryClient();

  return useMutation(
    (notificationId: number) =>
      NotificationService.readOne(axiosClient, notificationId),
    {
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          NotificationServiceQueryKeys.getLastTen
        );
      },
    }
  );
};

/**
 * Mark all notifications that had read. E.g. by clicking "Tandai semua telah dibaca".
 *
 * @access — POST /readAllNotifications
 */
export const useReadAllNotifications = () => {
  const axiosClient = useAxiosClient();
  const queryClient = useQueryClient();

  return useMutation(() => NotificationService.readAll(axiosClient), {
    onSuccess: async () => {
      await queryClient.invalidateQueries(
        NotificationServiceQueryKeys.getLastTen
      );
    },
  });
};
