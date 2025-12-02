import {
  HttpRequestBaseSucceedResponse,
  HttpRequestWithDataSucceedResponse,
} from "types/common";

export enum AttendanceActivityQueryKeys {
  FIND = "ATTENDANCE_ACTIVITIES_GET",
}

/**
 * @access GET /getAttendanceActivities
 */
export type IGetAttendanceActivitiesSucceedResponse =
  HttpRequestWithDataSucceedResponse<GetAttendanceActivitesData>;

export interface GetAttendanceActivitesData {
  today_activities: Activity[];
  last_two_month_activities: Activity[];
}

export interface Activity {
  [x: string]: any;
  id: number;
  user_id: number;
  attendance_form_id: number;
  details: ActivityDetail[];
  updated_at: Date;
}

export interface ActivityDetail {
  value: number[] | string;
  key: string;
  charge_code_name: string;
}

/**
 * @access POST /addAttendanceActivity
 */
export interface IAddAttendanceActivityPayload {
  attendance_form_id: number;
  details: ActivityDetail[];
}

export interface IAddAttendanceActivitySucceedResponse
  extends HttpRequestBaseSucceedResponse {
  id: number;
}

/**
 * @access PUT /updateAttendanceActivity
 */
export interface IUpdateAttendanceActivityPayload {
  id: number;
  details: ActivityDetail[];
}
