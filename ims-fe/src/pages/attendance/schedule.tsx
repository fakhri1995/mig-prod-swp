import { CloseOutlined, InfoCircleOutlined } from "@ant-design/icons";
import {
  Button,
  DatePicker,
  Input,
  Select,
  Spin,
  Table,
  Tooltip,
  notification,
} from "antd";
// import locale from "antd/lib/date-picker/locale/id_ID";
import { ColumnsType } from "antd/lib/table";
import { AxiosResponse } from "axios";
import { set } from "date-fns";
import moment from "moment";
import { GetServerSideProps, NextPage } from "next";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";

import ButtonSys from "components/button";
import DrawerSchedule from "components/drawer/attendance/drawerSchedule";
import { AccessControl } from "components/features/AccessControl";
import {
  AlertCircleIconSvg,
  CalendarOffIconSvg,
  CalendarStatsIconSvg,
  CheckIconSvg,
  DownloadIconSvg,
  EditIconSvg,
  LeftIconSvg,
  PlusIconSvg,
  RightIconSvg,
  SearchIconSvg,
  TrashIconSvg,
} from "components/icon";
import LayoutDashboard from "components/layout-dashboard";
import ModalScheduleCreate from "components/modal/attendance/modalScheduleCreate";
import ModalScheduleUpdate from "components/modal/attendance/modalScheduleUpdate";
import { ModalDelete } from "components/modal/modalConfirmation";
import { ModalHapus2 } from "components/modal/modalCustom";
import { EksporShiftDrawer } from "components/screen/attendance/shared/EksporShiftDrawer";

import { useAccessControl } from "contexts/access-control";

import { useAxiosClient } from "hooks/use-axios-client";

import { DAYS, MAX_SCHEDULED_DAYS, TODAY } from "lib/constants";
import {
  ATTENDANCE_SCHEDULES_GET,
  ATTENDANCE_SCHEDULE_ADD,
  ATTENDANCE_SCHEDULE_ALL_DELETE,
  ATTENDANCE_SCHEDULE_UPDATE,
  COMPANY_CLIENTS_GET,
  RECRUITMENT_ROLES_LIST_GET,
  SCHEDULE_EXPORT,
  SIDEBAR_ATTENDANCE_SCHEDULE,
} from "lib/features";

import {
  AgentScheduleData,
  AttendanceScheduleService,
  IGetSchedulesPaginateSucceedResponse,
  ScheduleData,
} from "apis/attendance";
import { CompanyService } from "apis/company";
import { EmployeeService } from "apis/employee";

import httpcookie from "cookie";

import { PageBreadcrumbValue, ProtectedPageProps } from "types/common";

const ScheduleAttendancePage: NextPage<ProtectedPageProps> = ({
  dataProfile,
  token,
}) => {
  // 1. Init
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetSchedules = hasPermission(ATTENDANCE_SCHEDULES_GET);
  const isAllowedToAddSchedule = hasPermission(ATTENDANCE_SCHEDULE_ADD);
  const isAllowedToUpdateSchedule = hasPermission(ATTENDANCE_SCHEDULE_UPDATE);
  const isAllowedToExportSchedule = hasPermission(SCHEDULE_EXPORT);
  const isAllowedToGetCompanyList = hasPermission(COMPANY_CLIENTS_GET);
  const isAllowedToGetRoleList = hasPermission(RECRUITMENT_ROLES_LIST_GET);
  const isAllowedToDeleteAllSchedule = hasPermission(
    ATTENDANCE_SCHEDULE_ALL_DELETE
  );

  const [rolePage, setRolePage] = useState(null);
  const [isExportDrawerShown, setIsExportDrawerShown] = useState(false);

  useEffect(() => {
    if (isAllowedToGetSchedules) {
      const isSuperAdmin = dataProfile.data.roles?.some(
        (role) => role.name === "Super Admin"
      );
      if (!isSuperAdmin) {
        const isShiftLeader = dataProfile.data.roles?.some(
          (role) => role.name === "Shift Leader"
        );
        if (isShiftLeader) {
          setRolePage("Shift Leader");
          setQueryParams({
            ...queryParams,
            company_id: dataProfile?.data?.company?.id,
          });
        }
      } else {
        setRolePage("Super Admin");
      }
    }
  }, [isAllowedToGetSchedules]);

  const axiosClient = useAxiosClient();
  const queryClient = useQueryClient();
  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
    keyword: withDefault(StringParam, null),
    start_at: withDefault(
      StringParam,
      moment().startOf("week").add(1, "day").format("YYYY-MM-DD")
    ),
    company_id: withDefault(NumberParam, 0),
    position: withDefault(StringParam, null),
  });

  const pageBreadcrumb: PageBreadcrumbValue[] = [
    {
      name: "Work Schedule",
    },
  ];

  // 2. Use State
  const [dataSchedules, setDataSchedules] = useState<AgentScheduleData[]>([]);
  const [currentDataSchedule, setCurrentDataSchedule] = useState<ScheduleData>({
    id: null,
    user_id: null,
    date: "",
    shift_id: null,
  });

  const [currentDataScheduleCreate, setCurrentDataScheduleCreate] = useState({
    id: null,
    name: "",
    user_id: null,
    date: "",
    shift_id: null,
  });

  const [isShowCreateDrawer, setShowCreateDrawer] = useState(false);
  const [isShowCreateModal, setShowCreateModal] = useState(false);
  const [isShowUpdateModal, setShowUpdateModal] = useState(false);
  const [isShowDeleteAllModal, setShowDeleteAllModal] = useState(false);

  const [currentStartOfWeek, setCurrentStartOfWeek] = useState(
    moment().startOf("week").add(1, "days")
  );
  const [currentEndOfWeek, setCurrentEndOfWeek] = useState(
    moment().startOf("week").add(7, "days")
  );

  const [isSelectMode, setSelectMode] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<
    AgentScheduleData[]
  >([]);

  // 3. Use Effect & Use Query
  const {
    data: dataRawSchedules,
    isLoading: loadingSchedules,
    refetch: refetchSchedules,
  } = useQuery(
    [ATTENDANCE_SCHEDULES_GET, queryParams],
    () =>
      AttendanceScheduleService.getSchedules(
        isAllowedToGetSchedules,
        axiosClient,
        queryParams
      ),
    {
      enabled: isAllowedToGetSchedules,
      select: (response: AxiosResponse<IGetSchedulesPaginateSucceedResponse>) =>
        response.data.data,
      onSuccess: (data) => {
        let schedules = data.data;
        setDataSchedules(schedules);
      },
      onError: (error) => {
        notification.error({
          message: "Failed to get schedules.",
        });
      },
    }
  );

  const {
    data: companyList,
    isLoading: loadingCompanyListt,
    refetch: refetchCompanyList,
  } = useQuery(
    [COMPANY_CLIENTS_GET],
    () => CompanyService.getCompanyClientList(axiosClient, true),
    {
      enabled: isAllowedToGetCompanyList,
      select: (response) => response.data.data,
      onError: (error) => {
        notification.error({
          message: "Failed to get list of company.",
        });
      },
    }
  );

  const {
    data: roleList,
    isLoading: loadingRoleList,
    refetch: refetchRoleList,
  } = useQuery(
    [RECRUITMENT_ROLES_LIST_GET],
    () => EmployeeService.getEmployeeRoleList(token, isAllowedToGetRoleList),
    {
      enabled: isAllowedToGetRoleList,
      select: (response) => response.data,
    }
  );

  const onMutationSucceed = (queryKey: string, message: string) => {
    queryClient.invalidateQueries(queryKey);
    notification.success({
      message,
    });
  };

  // 4. Event Handler
  const { mutate: deleteAllSchedule, isLoading: loadingDeleteAllSchedule } =
    useMutation(
      (userIds: number[]) =>
        AttendanceScheduleService.deleteAllSchedule(
          isAllowedToDeleteAllSchedule,
          axiosClient,
          userIds
        ),
      {
        onSuccess: (response) => {
          onMutationSucceed(ATTENDANCE_SCHEDULES_GET, response.data.message);
          handleCloseDelete();
        },
        onError: (error) => {
          notification.error({ message: "Failed to delete schedules." });
        },
      }
    );

  const handleShowCreate = (data: ScheduleData) => {
    setCurrentDataSchedule({
      ...data,
      user_id: data.id,
    });
    // setCurrentDataScheduleCreate({
    //   ...currentDataScheduleCreate,
    //   name: data.name,
    //   id:data.id,
    //   user_id: data.id,
    //     date: data.date,
    // })
    setShowCreateModal(true);
  };

  const handleShowUpdate = (data: ScheduleData) => {
    setCurrentDataSchedule(data);
    setShowUpdateModal(true);
  };

  const handleCloseDelete = () => {
    setSelectedEmployees([]);
    setShowDeleteAllModal(false);
    setSelectMode(false);
  };

  const setCurrentWeekRange = (startDate) => {
    setCurrentStartOfWeek(startDate);
    setCurrentEndOfWeek(moment(startDate).add(6, "days"));
    setQueryParams({
      start_at: moment(startDate).format("YYYY-MM-DD"),
    });
  };

  const handleClickPrevWeek = () => {
    let startOfWeek = moment(currentStartOfWeek)
      .startOf("week")
      ?.subtract(1, "week")
      ?.add(1, "days"); // Set first day of the week to Monday
    setCurrentWeekRange(startOfWeek);
  };

  const handleClickNextWeek = () => {
    let startOfWeek = moment(currentStartOfWeek)
      .startOf("week")
      ?.add(1, "week")
      ?.add(1, "days"); // Set first day of the week to Monday
    setCurrentWeekRange(startOfWeek);
  };

  const handleClickPrevMonth = () => {
    let startOfWeek = moment(currentStartOfWeek)
      ?.subtract(1, "month")
      ?.startOf("week")
      ?.add(1, "days"); // Set first day of the week to Monday
    setCurrentWeekRange(startOfWeek);
  };

  const handleClickNextMonth = () => {
    let startOfWeek = moment(currentStartOfWeek)
      ?.add(1, "month")
      ?.startOf("week")
      ?.add(1, "days"); // Set first day of the week to Monday
    setCurrentWeekRange(startOfWeek);
  };

  // 5. Columns
  const currentStartMonth = moment(currentStartOfWeek).format("MMMM YYYY");
  const currentEndMonth = moment(currentEndOfWeek).format("MMMM YYYY");
  const isCanBeScheduled =
    moment(currentEndOfWeek).diff(moment(), "days") < MAX_SCHEDULED_DAYS;

  const dateColumns = Array.from({ length: 7 }, (_, i) => {
    const currentDate = moment(currentStartOfWeek).add(i, "days");
    const isToday = currentDate.isSame(TODAY, "day");
    const isBeforeToday = currentDate.isBefore(TODAY, "day");
    return {
      title: (
        <div className="flex flex-col justify-center items-center">
          <div
            className={` w-14 h-14 rounded-full flex flex-col
            items-center justify-center 
            ${
              isToday
                ? `bg-primary100 border-2 border-primary25 text-white text-center`
                : `text-neutrals80`
            }`}
          >
            <p className="font-semibold text-sm leading-5">
              {DAYS[i].toUpperCase()}
            </p>
            <p className="font-bold text-base leading-4">
              {currentDate?.format("DD")}
            </p>
          </div>
        </div>
      ),
      dataIndex: ["schedule"],
      key: `date-${i}`,
      // width: 10,
      render: (schedules, record, index) => {
        let scheduleIdx = schedules.findIndex(
          (i) => i.date == currentDate?.format("YYYY-MM-DD")
        );

        // kalau tidak ada schedule
        if (scheduleIdx === -1) {
          return {
            children: (
              <div className="w-20 flex items-center justify-center">
                <button
                  onClick={() =>
                    // console.log('current date ',currentDate?.format("YYYY-MM-DD"))
                    handleShowCreate({
                      ...record,
                      date: currentDate.format("YYYY-MM-DD"),
                    })
                  }
                  // disabled={isBeforeToday}
                  className="bg-gray-100 flex flex-col items-center justify-center
            p-3 rounded-md w-24 h-16"
                >
                  <p className="mig-caption--bold text-gray-500 text-center">
                    Add Shift
                  </p>
                </button>
              </div>
            ),
          };
        }

        // kalau ada schedule (kode kamu yang lama)
        const schedule = schedules[scheduleIdx];

        return {
          children: (
            <div className="w-20 flex items-center justify-center">
              <button
                onClick={() => handleShowUpdate(schedule)}
                disabled={!isAllowedToUpdateSchedule || isBeforeToday}
                className="bg-backdrop flex flex-col items-center justify-center
          p-3 rounded-md w-24 h-16"
              >
                <p className="mig-caption--bold text-mono30 text-center">
                  {schedule?.shift?.title}
                </p>
                <p className="mig-caption text-mono50 whitespace-nowrap">
                  {schedule?.shift?.start_at?.slice(0, 5)} -{" "}
                  {schedule?.shift?.end_at?.slice(0, 5)}
                </p>
              </button>
            </div>
          ),
        };
      },
    };
  });

  const calendarColumns: ColumnsType<AgentScheduleData> = [
    {
      title: isSelectMode ? (
        <ButtonSys
          fullWidth
          type={"default"}
          color="danger"
          onClick={() => setShowDeleteAllModal(true)}
          disabled={!isAllowedToDeleteAllSchedule}
        >
          <div className="flex flex-row items-center space-x-2">
            <CalendarOffIconSvg size={16} />
            <p className="whitespace-nowrap">Clear Schedule</p>
          </div>
        </ButtonSys>
      ) : (
        ""
      ),
      dataIndex: "name",
      key: "name",
      width: 200,
      className: "border-r",
      render: (text, record, index) => {
        return {
          children: (
            <div className="flex flex-col ">
              <p className="mig-caption--medium text-mono30">{record?.name}</p>
              <p className="mig-small text-mono50">{record?.position}</p>
              <p className="mig-small text-mono50">{record?.company_name}</p>
            </div>
          ),
        };
      },
    },
    {
      title: (
        <button
          onClick={handleClickPrevWeek}
          className="bg-mono100 p-2 w-9 h-9 rounded-full 
            flex items-center justify-center hover:opacity-75"
        >
          <LeftIconSvg color={"#808080"} size={16} />
        </button>
      ),
      width: 60,
    },

    ...dateColumns,
    {
      title: (
        <>
          {isCanBeScheduled ? (
            <button
              onClick={handleClickNextWeek}
              disabled={!isCanBeScheduled}
              className={`bg-mono100 p-2 w-9 h-9 rounded-full 
            flex items-center justify-center hover:opacity-75`}
            >
              <RightIconSvg color={"#808080"} size={16} />
            </button>
          ) : (
            <Tooltip
              title={
                <div className="flex gap-3 items-center p-2 text-mono30 rounded-lg">
                  <InfoCircleOutlined color="#4D4D4D" size={18} />
                  <p className="font-bold">
                    Next schedule is not yet available
                  </p>
                </div>
              }
              color="#FFFFFF"
              placement="bottomLeft"
            >
              <div>
                <button
                  disabled={!isCanBeScheduled}
                  className="bg-mono100 p-2 w-9 h-9 rounded-full 
                 flex items-center justify-center opacity-30"
                >
                  <RightIconSvg color={"#808080"} size={16} />
                </button>
              </div>
            </Tooltip>
          )}
        </>
      ),
      width: 60,
    },
  ];

  return (
    <LayoutDashboard
      dataProfile={dataProfile}
      tok={token}
      fixedBreadcrumbValues={pageBreadcrumb}
      sidemenu="attendance/schedule"
    >
      <div className="mig-platform--p-0 grid grid-cols-1" id="mainWrapper">
        {/* Table Daftar Jadwal */}
        <div className="flex flex-col mb-6">
          {/* Filter */}
          <div className="flex flex-col lg:flex-row items-end md:items-center gap-3 py-3 px-4">
            {/* Search by keyword (kata kunci) */}
            <div className="w-full ">
              <Input
                style={{ width: `100%` }}
                placeholder="Search schedule here"
                allowClear
                onChange={(e) => {
                  setTimeout(
                    () =>
                      setQueryParams({
                        keyword: e.target.value,
                        page: 1,
                      }),
                    1000
                  );
                }}
                disabled={!isAllowedToGetSchedules}
              />
            </div>
            {rolePage == "Super Admin" && (
              <div className="w-full ">
                <Select
                  allowClear
                  showSearch
                  disabled={!isAllowedToGetCompanyList}
                  placeholder="Select Company"
                  style={{ width: `100%` }}
                  onChange={(value) => {
                    setQueryParams({ company_id: value, page: 1 });
                  }}
                  optionFilterProp="children"
                  filterOption={(
                    input,
                    option: { label: string; value: number }
                  ) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {companyList?.map((item) => (
                    <Select.Option
                      key={item.id}
                      value={item.id}
                      label={item.name}
                    >
                      {item.name}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}
            <div className="w-full ">
              <Select
                allowClear
                showSearch
                disabled={!isAllowedToGetRoleList}
                placeholder="Select Role"
                style={{ width: `100%` }}
                onChange={(value) => {
                  setQueryParams({ position: value, page: 1 });
                }}
                optionFilterProp="children"
                filterOption={(
                  input,
                  option: { label: string; value: string }
                ) => option?.label?.toLowerCase().includes(input.toLowerCase())}
              >
                {roleList?.map((item) => (
                  <Select.Option
                    key={item.id}
                    value={item.role}
                    label={item.role}
                  >
                    {item.role}
                  </Select.Option>
                ))}
              </Select>
            </div>
            {!isSelectMode ? (
              <>
                <div className="w-full ">
                  <ButtonSys
                    fullWidth
                    type={"primary"}
                    onClick={() => setShowCreateDrawer(true)}
                    disabled={!isAllowedToAddSchedule}
                  >
                    <div className="flex flex-row items-center space-x-2 whitespace-nowrap">
                      <CalendarStatsIconSvg size={16} />
                      <p className="">Schedule an Employee</p>
                    </div>
                  </ButtonSys>
                </div>
                <div className="w-full flex gap-4">
                  <ButtonSys
                    type={"default"}
                    color="danger"
                    onClick={() => setSelectMode(true)}
                    disabled={!isAllowedToDeleteAllSchedule}
                  >
                    <div className="flex flex-row items-center space-x-2 whitespace-nowrap">
                      <CalendarOffIconSvg size={16} />
                      <p className="">Clear Schedule</p>
                    </div>
                  </ButtonSys>
                  <ButtonSys
                    square
                    type={"primary"}
                    color="mono100"
                    onClick={() => setIsExportDrawerShown(true)}
                    // disabled={!canExportTableData}
                  >
                    <DownloadIconSvg />
                  </ButtonSys>
                </div>
              </>
            ) : (
              <div className="w-full flex ">
                <ButtonSys
                  type={"default"}
                  color={"danger"}
                  fullWidth
                  onClick={() => {
                    setSelectMode(false);
                    setSelectedEmployees([]);
                  }}
                >
                  <div className="flex flex-row space-x-1 items-center">
                    <CloseOutlined />
                    <p>Cancel</p>
                  </div>
                </ButtonSys>
              </div>
            )}
          </div>

          {isSelectMode && (
            <div className="flex gap-2 items-center py-4 px-4">
              <CheckIconSvg color="#35763B" size={20} />
              <p className="mig-caption--bold">
                {selectedEmployees?.length} Employees Selected
              </p>
            </div>
          )}

          {!!queryParams?.keyword?.length && (
            <div className="flex gap-2 items-center py-4 px-4">
              <SearchIconSvg color="#35763B" size={20} />
              <p className="mig-caption">
                Displaying {dataRawSchedules?.total} results from{" "}
                <strong>{queryParams?.keyword}</strong>
              </p>
            </div>
          )}

          {/* Calendar */}
          <div>
            {/* Month header */}
            <div className="flex justify-between items-center p-4 border-t">
              <button
                onClick={() => handleClickPrevMonth()}
                className="bg-mono100 p-2 w-9 h-9 rounded-full 
                flex items-center justify-center hover:opacity-75"
              >
                <LeftIconSvg color={"#808080"} size={16} />
              </button>

              <div className="flex gap-2 items-center justify-center">
                <h4 className="mig-heading--4">
                  {currentStartMonth == currentEndMonth
                    ? currentStartMonth
                    : `${currentStartMonth} - ${currentEndMonth}`}
                </h4>

                <DatePicker
                  // open
                  allowClear={false}
                  bordered={false}
                  // locale={locale}
                  format={"MMMM YYYY"}
                  value={currentStartOfWeek}
                  className="scheduleCalendar cursor-pointer"
                  style={{
                    color: "#4D4D4D",
                    fontSize: "18px",
                    fontWeight: 700,
                  }}
                  disabledDate={(current) =>
                    moment(current).diff(TODAY, "days") > MAX_SCHEDULED_DAYS
                  }
                  onChange={(date) => {
                    if (date) {
                      setQueryParams({
                        start_at: moment(date)
                          .startOf("week")
                          .add(1, "day")
                          .format("YYYY-MM-DD"),
                      });
                      let startOfWeek = moment(date)
                        .startOf("week")
                        .add(1, "days");

                      setCurrentWeekRange(startOfWeek);
                    } else {
                      setQueryParams({
                        start_at: moment()
                          .startOf("week")
                          .add(1, "day")
                          .format("YYYY-MM-DD"),
                      });
                      let startOfWeek = moment().startOf("week").add(1, "days");
                      setCurrentWeekRange(startOfWeek);
                    }
                  }}
                />
              </div>

              {isCanBeScheduled ? (
                <button
                  onClick={handleClickNextMonth}
                  disabled={!isCanBeScheduled}
                  className="bg-mono100 p-2 w-9 h-9 rounded-full 
                flex items-center justify-center hover:opacity-75"
                >
                  <RightIconSvg color={"#808080"} size={16} />
                </button>
              ) : (
                <Tooltip
                  title={
                    <div className="flex gap-3 items-center p-2 text-mono30 rounded-lg">
                      <InfoCircleOutlined color="#4D4D4D" size={18} />
                      <p className="font-bold">
                        Next schedule is not yet available
                      </p>
                    </div>
                  }
                  color="#FFFFFF"
                  placement="bottomLeft"
                >
                  <div>
                    <button
                      disabled={!isCanBeScheduled}
                      className="bg-mono100 p-2 w-9 h-9 rounded-full 
                   flex items-center justify-center opacity-30"
                    >
                      <RightIconSvg color={"#808080"} size={16} />
                    </button>
                  </div>
                </Tooltip>
              )}
            </div>

            <Table
              dataSource={dataSchedules}
              columns={calendarColumns}
              rowKey={(record) => record.id}
              loading={loadingSchedules}
              className="border-t tableSchedule"
              scroll={{ x: 200 }}
              pagination={{
                current: queryParams.page,
                pageSize: queryParams.rows,
                total: dataRawSchedules?.total,
                showSizeChanger: true,
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} items`,
              }}
              onChange={(pagination, filters, sorter, extra) => {
                setQueryParams({
                  page: pagination.current,
                  rows: pagination.pageSize,
                });
              }}
              rowSelection={
                isSelectMode && {
                  type: "checkbox",
                  onChange: (_, selectedRows) => {
                    setSelectedEmployees(selectedRows);
                  },
                }
              }
            />
          </div>
        </div>
      </div>

      {/* Drawer Add Schedule */}
      <AccessControl hasPermission={ATTENDANCE_SCHEDULE_ADD}>
        <DrawerSchedule
          visible={isShowCreateDrawer}
          onvisible={setShowCreateDrawer}
          companyList={companyList}
          companyId={
            rolePage == "Shift Leader" ? dataProfile?.data?.company?.id : null
          }
        />
      </AccessControl>

      {/* Modal Create Schedule */}
      <AccessControl hasPermission={ATTENDANCE_SCHEDULE_ADD}>
        <ModalScheduleCreate
          initProps={token}
          data={currentDataSchedule}
          visible={isShowCreateModal}
          onvisible={setShowCreateModal}
        />
      </AccessControl>

      {/* Modal Update Schedule */}
      <AccessControl hasPermission={ATTENDANCE_SCHEDULE_UPDATE}>
        <ModalScheduleUpdate
          initProps={token}
          visible={isShowUpdateModal}
          onvisible={setShowUpdateModal}
          scheduleId={currentDataSchedule?.id}
        />
      </AccessControl>

      {/* Modal Confirmation Kosongkan Jadwal */}
      <AccessControl hasPermission={ATTENDANCE_SCHEDULE_ALL_DELETE}>
        <ModalDelete
          visible={isShowDeleteAllModal}
          // onvisible={setShowDeleteAllModal}
          onOk={() => {
            const selectedEmployeeeIds = selectedEmployees?.map((e) => e.id);
            deleteAllSchedule(selectedEmployeeeIds);
          }}
          onCancel={() => setShowDeleteAllModal(false)}
          itemName={"Schedule"}
          loading={loadingDeleteAllSchedule}
          disabled={!isAllowedToDeleteAllSchedule}
        >
          <div>
            <p className="mb-2">
              Are you sure you want to clear all schedules for the following{" "}
              <strong>{selectedEmployees.length} employee(s)</strong>:
            </p>
            {selectedEmployees?.map((item, idx) => (
              <p key={item?.id} className="font-bold">
                {`${idx + 1}. ${item.name}`}
              </p>
            ))}
          </div>
        </ModalDelete>
      </AccessControl>
      <AccessControl hasPermission={SCHEDULE_EXPORT}>
        <EksporShiftDrawer
          companyList={companyList}
          companyId={
            rolePage == "Shift Leader" ? dataProfile?.data?.company?.id : null
          }
          visible={isExportDrawerShown}
          onClose={() => setIsExportDrawerShown(false)}
        />
      </AccessControl>
    </LayoutDashboard>
  );
};

export const getServerSideProps: GetServerSideProps<
  ProtectedPageProps
> = async (ctx) => {
  var initProps = "";
  if (!ctx.req.headers.cookie) {
    return {
      redirect: {
        permanent: false,
        destination: "/login",
      },
    };
  }
  const cookiesJSON1 = httpcookie.parse(ctx.req.headers.cookie);
  if (!cookiesJSON1.token) {
    return {
      redirect: {
        permanent: false,
        destination: "/login",
      },
    };
  }
  initProps = cookiesJSON1.token;
  const resourcesGP = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/detailProfile`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    }
  );
  const resjsonGP = await resourcesGP.json();
  const dataProfile = resjsonGP;

  return {
    props: {
      dataProfile,
      token: initProps,
    },
  };
};

export default ScheduleAttendancePage;
