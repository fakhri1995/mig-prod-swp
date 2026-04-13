import { AgentDetailData, Role } from "apis/user";

import { ShiftDetailData } from "./attendance-shift.types";

import type {
  HttpRequestWithDataSucceedResponse,
  ProfileImageAttribute,
} from "types/common";

/**
 * @access GET /getSchedules
 */

export interface IGetSchedulesPaginateParams {
  page?: number;
  rows?: number;
  keyword?: string;
  start_at: string;
}

export type IGetSchedulesPaginateSucceedResponse =
  HttpRequestWithDataSucceedResponse<GetSchedulesPaginateData>;

export interface GetSchedulesPaginateData {
  current_page: number;
  data: AgentScheduleData[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: null;
  path: string;
  per_page: number;
  prev_page_url: string;
  to: number;
  total: number;
}

export interface AgentScheduleData extends AgentDetailData {
  company: {
    id: number;
    parent_id?: number;
    name: string;
    top_parent?: number;
  };
  schedule: ScheduleData[];
}

export interface ScheduleData {
  id: number;
  user_id: number;
  shift_id: number;
  date: string;
  created_at?: string;
  upated_at?: string;
  shift?: ShiftDetailData;
}

/**
 * @access GET /getSchedule
 */
export type IGetScheduleSucceedResponse =
  HttpRequestWithDataSucceedResponse<ScheduleDetailData>;

export interface ScheduleDetailData extends ScheduleData {
  user: ScheduleUserData;
}

export interface ScheduleUserData {
  id: number;
  email: string;
  name: string;
  nip: string;
  phone_number: string;
  company_id: number;
  role: number;
  position: string;
  is_enabled: number;
  created_time: string;
  deleted_at?: string | null;
  company: ScheduleCompanyData;
}

export interface ScheduleUserDataCreate {
  user_id: number;
  shift_id: number;
  id: number;
  email: string;
  name: string;
  nip: string;
  phone_number: string;
  company_id: number;
  role: number;
  position: string;
  is_enabled: number;
  date: string;
  created_time: string;
  deleted_at?: string | null;
  company: ScheduleCompanyData;
}

export interface ScheduleCompanyData {
  id: number;
  parent_id: number;
  name: string;
  address: string;
  phone_number: string;
  role: number;
  is_enabled: number;
  singkatan: string;
  tanggal_pkp: Date | string;
  penanggung_jawab: string;
  npwp: string;
  fax: string;
  email: string;
  website: string;
  check_in_time?: string;
  autocheckout: number;
  deleted_at?: string;
}

/**
 * @access POST /addSchedule
 */
export interface IAddSchedulePayload {
  user_ids: number[];
  shift_id: number;
  date: string;
  forever?: boolean;
  start_date?: string;
  end_date?: string;
  repeats?: number[];
}

/**
 * @access PUT /updateSchedule
 */
export interface IUpdateSchedulePayload {
  id: number;
  shift_id: number;
}

export interface ICreateSchedulePayload {
  user_id: number;
  shift_id: number;
  date: string;
}

/**
 * @access GET /getCurrentSchedule
 */
export type IGetCurrentScheduleSucceedResponse =
  HttpRequestWithDataSucceedResponse<ScheduleData>;
export interface IGetCurrentScheduleParams {
  user_id: number;
  date: string;
}
