import type { AxiosInstance } from "axios";
import { addDays } from "date-fns";
import QueryString from "qs";

import { formatDateToLocale } from "lib/date-utils";
import { objectToFormData, permissionWarningNotification } from "lib/helper";

import {
  GetShiftsDropdownData,
  IAddShiftPayload,
  IGetShiftSucceedResponse,
  IGetShiftsDropdownParams,
  IGetShiftsDropdownsSucceedResponse,
  IGetShiftsPaginateParams,
  IGetShiftsPaginateSucceedResponse,
  IUpdateShiftPayload,
  IUpdateShiftStatusPayload,
  ShiftDetailDropdownData,
} from "./attendance-shift.types";

import { HttpRequestBaseSucceedResponse } from "types/common";

export class AttendanceShiftService {
  /**
   * Retrieve all shifts with pagination.
   *
   * @access GET /getShifts
   */
  static async getShifts(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    params?: IGetShiftsPaginateParams
  ) {
    if (!hasFeature) {
      permissionWarningNotification("Mendapatkan", "Daftar Shift Kerja");
      return;
    }

    const qs = QueryString.stringify(params, { addQueryPrefix: true });

    return await axiosClient.get<IGetShiftsPaginateSucceedResponse>(
      "/getShifts" + qs
    );
  }

  static async getShiftsDropdown(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    params?: IGetShiftsDropdownParams
  ): Promise<ShiftDetailDropdownData[]> {
    if (!hasFeature) {
      permissionWarningNotification("Mendapatkan", "Daftar Shift Kerja");
      return [];
    }

    const qs = QueryString.stringify(params, { addQueryPrefix: true });

    const res = await axiosClient.get<GetShiftsDropdownData>(
      "/getShiftsDropdown" + qs
    );

    return res.data.data; // ⬅️ AMBIL ARRAY-NYA
  }

  /**
   * Retrieve shift detail by its ID.
   *
   * @access GET /getShift
   */
  static async getShift(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    shiftId: number
  ) {
    if (!hasFeature) {
      permissionWarningNotification("Mendapatkan", "Detail Shift Kerja");
      return;
    }

    const querySearch = QueryString.stringify(
      { id: shiftId },
      { addQueryPrefix: true }
    );

    return await axiosClient.get<IGetShiftSucceedResponse>(
      "/getShift" + querySearch
    );
  }

  /**
   * Add new shift
   *
   * @access POST /addShift
   */
  static async addShift(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    payload: IAddShiftPayload
  ) {
    if (!hasFeature) {
      permissionWarningNotification("Menambah", "Shift Kerja");
      return;
    }

    return await axiosClient.post<HttpRequestBaseSucceedResponse>(
      "/addShift",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  /**
   * Update shift by its ID
   *
   * @access PUT /updateShift
   */
  static async updateShift(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    payload: IUpdateShiftPayload
  ) {
    if (!hasFeature) {
      permissionWarningNotification("Mengubah", "Shift Kerja");
      return;
    }

    return await axiosClient.put<HttpRequestBaseSucceedResponse>(
      "/updateShift",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  /**
   * Update shift status by its ID
   *
   * @access PUT /updateShiftStatus
   */
  static async updateShiftStatus(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    payload: IUpdateShiftStatusPayload
  ) {
    if (!hasFeature) {
      permissionWarningNotification("Mengubah", "Status Shift Kerja");
      return;
    }

    return await axiosClient.put<HttpRequestBaseSucceedResponse>(
      "/updateShiftStatus",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  /**
   * Delete shift by its ID.
   *
   * @access DELETE /deleteShift
   */
  static async deleteShift(
    hasFeature: boolean,
    axiosClient: AxiosInstance,
    shiftId: number
  ) {
    const querySearch = QueryString.stringify(
      { id: shiftId },
      { addQueryPrefix: true }
    );
    if (!hasFeature) {
      permissionWarningNotification("Menghapus", "Shift Kerja");
      return;
    }

    return await axiosClient.delete<IGetShiftSucceedResponse>(
      "/deleteShift" + querySearch
    );
  }
}
