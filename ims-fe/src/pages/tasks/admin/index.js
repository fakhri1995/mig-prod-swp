import { DownOutlined, SearchOutlined } from "@ant-design/icons";
import {
  DatePicker,
  Empty,
  Input,
  Progress,
  Select,
  Spin,
  Tree,
  TreeSelect,
  notification,
} from "antd";
import moment from "moment";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import {
  COMPANY_LISTS_GET,
  TASKS_GET,
  TASK_ADD, // Tambah Tipe Task
  TASK_DEADLINE_GET,
  TASK_STAFF_COUNTS_GET,
  TASK_STAFF_STATUSES_GET,
  TASK_STATUS_LIST_GET,
  TASK_TYPES_GET, // Add new task button and drawer
  TASK_TYPE_ADD,
  TASK_TYPE_COUNTS_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Buttonsys from "../../../components/button";
import DrawerTaskCreate from "../../../components/drawer/tasks/drawerTaskCreate";
import DrawerTaskTypesCreate from "../../../components/drawer/tasks/drawerTaskTypesCreate";
import {
  AlerttriangleIconSvg,
  BackIconSvg,
  CalendartimeIconSvg,
  CircleXIconSvg,
  ClipboardcheckIconSvg,
  EditIconSvg,
  ListcheckIconSvg,
  LocationIconSvg,
  MappinIconSvg,
  SearchIconSvg,
  SortAscendingIconSvg,
  UserIconSvg,
} from "../../../components/icon";
import Layout from "../../../components/layout-dashboard";
import st from "../../../components/layout-dashboard-management.module.css";
import ManageTask from "../../../components/screen/task/managetask";
import TaskAdminTable from "../../../components/screen/task/taskadmintable";
import TaskDeadline from "../../../components/screen/task/taskdeadline";
import TaskStaff from "../../../components/screen/task/taskstaff";
import TaskStatus from "../../../components/screen/task/taskstatus";
import TaskType from "../../../components/screen/task/tasktype";
import {
  TableCustomAdminTask,
  TableCustomStaffTask,
} from "../../../components/table/tableCustom";
import { H1, H2, Label, Text } from "../../../components/typography";
import { createKeyPressHandler } from "../../../lib/helper";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import httpcookie from "cookie";

Chart.register(
  ArcElement,
  Tooltip,
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  PointElement
);

const TaskIndex = ({ initProps, dataProfile, sidemenu }) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  // Task table data source and data filtering
  const isAllowedToGetTaskList = hasPermission(TASKS_GET);
  // Tree dropdown when the User clicking "Location" icon on each card (Status Task, Tipe Task, and Deadline Task)
  const isAllowedToGetCompanyLocationList = hasPermission(COMPANY_LISTS_GET);

  // "Status Task" chart's data source
  const isAllowedToGetStatusTaskList = hasPermission(TASK_STATUS_LIST_GET);
  // "Tipe Task Terbanyak" chart's data source
  const isAllowedToGetTaskTypeCount = hasPermission(TASK_TYPE_COUNTS_GET);
  // "Deadline Task" chart's data source
  const isAllowedToGetTaskDeadlineList = hasPermission(TASK_DEADLINE_GET);
  // "Staff" chart's data source
  const isAllowedToGetTaskStaffCount = hasPermission(TASK_STAFF_COUNTS_GET);

  // "Lihat Semua" (semua staff list table)
  const isAllowedToGetTaskStaffList = hasPermission(TASK_STAFF_STATUSES_GET);

  // "Semua Tipe Task" input field
  const isAllowedToSearchTaskType = hasPermission(TASK_TYPES_GET);

  const canAddNewTask = hasPermission([
    TASK_ADD,
    TASK_TYPES_GET,
    COMPANY_LISTS_GET,
  ]);
  const canAddNewTaskType = hasPermission([TASK_TYPE_ADD, TASK_TYPES_GET]);

  /**
   * A conditional callback when User clicking "MappinIconSvg" button
   *
   * @example
   * ```ts
   * if (canOpenLocationTreeDropdown()) {
   *   // show the dropdown tree
   * }
   * ```
   */
  const canOpenLocationTreeDropdown = useCallback(() => {
    if (!isAllowedToGetCompanyLocationList) {
      permissionWarningNotification("Memperbarui", "Lokasi Company");
    }

    return isAllowedToGetCompanyLocationList;
  }, [isAllowedToGetCompanyLocationList]);

  //1.Init
  const rt = useRouter();
  const pathArr = rt.pathname.split("/").slice(1);

  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
  });

  //useState
  //1.1.STATUS LIST
  const [statustaskdata, setstatustaskdata] = useState([]);
  const [loadingstatustaskdata, setloadingstatustaskdata] = useState(true);
  //1.1.1.status - date
  const [statustaskdatefilter, setstatustaskdatefilter] = useState(false);
  const [statustaskdatestate, setstatustaskdatestate] = useState({
    from: "",
    to: "",
  });
  //1.1.2.status - location
  const [statustaskloc, setstatustaskloc] = useState([]);
  const [statustasklocstate, setstatustasklocstate] = useState("");
  const [statusloctoggle, setstatusloctoggle] = useState(false);
  //1.2.TASK TYPE COUNT
  const [ttccolorbar, setttccolorbar] = useState([
    "#2F80ED",
    "#E5C471",
    "#BF4A40",
    "#6AAA70",
  ]);
  const [ttcdata, setttcdata] = useState([]);
  const [loadingttcdata, setloadingttcdata] = useState(true);
  //1.2.2.task type count - location
  const [ttcloc, setttcloc] = useState([]);
  const [ttloctoggle, setttloctoggle] = useState(false);
  //1.3.DEADLINE TASK
  const [dtdata, setdtdata] = useState({
    deadline: {
      today_deadline: 0,
      tomorrow_deadline: 0,
      first_range_deadline: 0,
      second_range_deadline: 0,
      third_range_deadline: 0,
    },
    date: {
      first_start_date: "",
      first_end_date: "",
      second_start_date: "",
      second_end_date: "",
      third_start_date: "",
      third_end_date: "",
    },
  });
  const [loadingdtdata, setloadingdtdata] = useState(true);
  //1.3.1.deadline task - date
  const [dtdatestate, setdtdatestate] = useState({
    from: "",
    to: "",
  });
  const [dtdatefilter, setdtdatefilter] = useState(false);
  //1.3.2.deadline task - location
  const [dtloc, setdtloc] = useState([]);
  const [dtlocstate, setdtlocstate] = useState("");
  const [dtloctoggle, setdtloctoggle] = useState(false);
  //1.4.STAFF COUNT
  const [scdata, setscdata] = useState({
    total_staff: 0,
    total_staff_without_task: 0,
    percentage: 0,
  });
  const [loadingscdata, setloadingscdata] = useState(true);
  //TASK TYPES
  //create - task type
  const [drawertasktypecreate, setdrawertasktypecreate] = useState(false);
  //TASKS
  const [datarawtask, setdatarawtask] = useState({
    current_page: "",
    data: [],
    first_page_url: "",
    from: null,
    last_page: null,
    last_page_url: "",
    next_page_url: "",
    path: "",
    per_page: null,
    prev_page_url: null,
    to: null,
    total: null,
  });
  const [datatasks, setdatatasks] = useState([]);
  const [loadingtasks, setloadingtasks] = useState(false);
  const [loadingcreate, setloadingcreate] = useState(false);
  //filter dan sort - tasks
  const [datafiltertipetasks, setdatafiltertipetasks] = useState([]);
  const [datafilterlokasi, setdatafilterlokasi] = useState([]);
  const [searchstate, setsearchstate] = useState("");

  const [statusfilterstate, setstatusfilterstate] = useState("");
  const [lokasifilterstate, setlokasifilterstate] = useState("");
  const [fromdatefilterstate, setfromdatefilterstate] = useState("");
  const [todatefilterstate, settodatefilterstate] = useState("");
  const [tasktypefilterstate, settasktypefilterstate] = useState("");
  const [fetchingtasktypes, setfetchingtasktypes] = useState(false);

  //create - tasks
  const [drawertaskcreate, setdrawertaskcreate] = useState(false);
  //STAFF
  const [datarawstaff, setdatarawstaff] = useState({
    current_page: "",
    data: [],
    first_page_url: "",
    from: null,
    last_page: null,
    last_page_url: "",
    next_page_url: "",
    path: "",
    per_page: null,
    prev_page_url: null,
    to: null,
    total: null,
  });
  const [datastaff, setdatastaff] = useState([]);
  const [loadingstaff, setloadingstaff] = useState(true);
  const [viewdetailstaff, setviewdetailstaff] = useState(false);
  const [pagestaff, setpagestaff] = useState(1);
  const [rowsstaff, setrowsstaff] = useState(10);
  const [searcingstaff, setsearcingstaff] = useState("");
  const [intervaldatestafffilter, setintervaldatestafffilter] = useState(false);
  const [sortingstaff, setsortingstaff] = useState({
    sort_by: "",
    sort_type: "",
  });
  const [intervaldatestaff, setintervaldatestaff] = useState({
    from: "",
    to: "",
  });

  //2. columns table
  const columnsTask = [
    {
      title: "No",
      dataIndex: "num",
      render: (text, record, index) => {
        return {
          children: <>{datarawtask.from + index}</>,
        };
      },
    },
    {
      title: "Nomor Task",
      dataIndex: "id",
      render: (text, record, index) => {
        const hasTicket = record.reference !== null;
        let ticketIdContent = null;
        if (hasTicket) {
          ticketIdContent = ` / ${record.reference?.type?.code}-${record.reference?.ticketable_id}`;
        }

        return {
          children: (
            <>
              T-000{record.id}
              {ticketIdContent}
            </>
          ),
        };
      },
      sorter: isAllowedToGetTaskList ? (a, b) => a.id < b.id : false,
    },
    {
      title: "Tipe Task",
      dataIndex: "name",
      render: (text, record, index) => {
        return {
          children: (
            <>{record.task_type === null ? `-` : record.task_type.name}</>
          ),
        };
      },
      // sorter: (a, b) => a.task_type.name.localeCompare(b.task_type.name),
    },
    {
      title: "Judul Task",
      dataIndex: "name",
      render: (text, record, index) => {
        return {
          children: (
            <>{record.name === "" || record.name === "-" ? `-` : record.name}</>
          ),
        };
      },
      sorter: isAllowedToGetTaskList
        ? (a, b) => a.name.localeCompare(b.name)
        : false,
    },
    {
      title: "Deadline",
      dataIndex: "deadline",
      render: (text, record, index) => {
        return {
          children: (
            <>
              {record.deadline === null
                ? `-`
                : moment(record.deadline).locale("id").format("lll")}
            </>
          ),
        };
      },
      sorter: isAllowedToGetTaskList
        ? (a, b) => a.deadline > b.deadline
        : false,
    },
    {
      title: "Staff",
      dataIndex: "users",
      render: (text, record, index) => {
        return {
          children: (
            <>
              {record.users.length === 0
                ? `-`
                : record.users.map((docmap) => docmap.name).join(", ")}
            </>
          ),
        };
      },
    },
    {
      title: "Lokasi",
      dataIndex: "location",
      render: (text, record, index) => {
        return {
          children: (
            <>
              {record.location === null ? `-` : record.location.full_location}
            </>
          ),
        };
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      align: `center`,
      render: (text, record, index) => {
        return {
          children: (
            <>
              {record.status === 1 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-overdue bg-opacity-10 text-overdue">
                  Overdue
                </div>
              )}
              {record.status === 2 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-open bg-opacity-10 text-open">
                  Open
                </div>
              )}
              {record.status === 3 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-onprogress bg-opacity-10 text-onprogress">
                  On-Progress
                </div>
              )}
              {record.status === 4 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-onhold bg-opacity-10 text-onhold">
                  On-Hold
                </div>
              )}
              {record.status === 5 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-completed bg-opacity-10 text-completed">
                  Completed
                </div>
              )}
              {record.status === 6 && (
                <div className="rounded-md h-auto px-3 text-center py-1 bg-closed bg-opacity-10 text-closed">
                  Closed
                </div>
              )}
            </>
          ),
        };
      },
      sorter: isAllowedToGetTaskList ? (a, b) => a.status < b.status : false,
      filters: isAllowedToGetTaskList
        ? [
            {
              text: "Overdue",
              value: 1,
            },
            {
              text: "Open",
              value: 2,
            },
            {
              text: "On Progress",
              value: 3,
            },
            {
              text: "On Hold",
              value: 4,
            },
            {
              text: "Completed",
              value: 5,
            },
            {
              text: "Closed",
              value: 6,
            },
          ]
        : undefined,
      onFilter: (value, record) => record.status === value,
      filterMultiple: false,
    },
  ];

  const columnsStaffTask = [
    {
      title: "No",
      dataIndex: "num",
      render: (text, record, index) => {
        return {
          children: <>{datarawstaff.from + index}</>,
        };
      },
    },
    {
      title: "Nama Staff",
      dataIndex: "name",
      render: (text, record, index) => {
        return {
          children: (
            <div className=" flex items-center">
              <div className=" rounded-full w-10 h-10 mr-1">
                <img
                  src={
                    record.profile_image === "-"
                      ? "/image/staffTask.png"
                      : record.profile_image
                  }
                  className=" object-contain"
                  alt=""
                />
              </div>
              <p className=" mb-0 text-sm font-semibold">{record.name}</p>
            </div>
          ),
        };
      },
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "Overdue",
      dataIndex: "overdue",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[0].status_count}</>,
        };
      },
    },
    {
      title: "Open",
      dataIndex: "open",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[1].status_count}</>,
        };
      },
    },
    {
      title: "On Progess",
      dataIndex: "onprogress",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[2].status_count}</>,
        };
      },
    },
    {
      title: "On Hold",
      dataIndex: "onhold",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[3].status_count}</>,
        };
      },
    },
    {
      title: "Completed",
      dataIndex: "completed",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[4].status_count}</>,
        };
      },
    },
    {
      title: "Closed",
      dataIndex: "closed",
      render: (text, record, index) => {
        return {
          children: <>{record.status_list[5].status_count}</>,
        };
      },
    },
    {
      title: "Jumlah Task",
      dataIndex: "sum_task",
      render: (text, record, index) => {
        return {
          children: <>{record.sum_task}</>,
        };
      },
    },
  ];

  //HANDLER
  const onFilterTask = () => {
    setloadingtasks(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getTasks?page=1&rows=${queryParams.rows}&sort_by=${queryParams.sort_by}&sort_type=${queryParams.sort_type}&keyword=${searchstate}&task_type=${tasktypefilterstate}&location=${lokasifilterstate}&from=${fromdatefilterstate}&to=${todatefilterstate}&status=[${statusfilterstate}]`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setdatarawtask(res2.data);
        setdatatasks(res2.data.data);
        setQueryParams({ page: 1 });
        setloadingtasks(false);
      });
  };

  const { onKeyPressHandler } = createKeyPressHandler(onFilterTask, "Enter");

  //USEEFFECT
  useEffect(() => {
    if (!isAllowedToGetTaskList) {
      permissionWarningNotification("Mendapatkan", "Daftar Task");
    }
  }, [isAllowedToGetTaskList]);

  useEffect(() => {
    if (!isAllowedToGetTaskList) {
      setloadingtasks(false);
      return;
    }

    const fetchData = async () => {
      setloadingtasks(true);
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getTasks?page=${queryParams.page}&rows=${queryParams.rows}&sort_by=${queryParams.sort_by}&sort_type=${queryParams.sort_type}&keyword=${searchstate}&task_type=${tasktypefilterstate}&location=${lokasifilterstate}&from=${fromdatefilterstate}&to=${todatefilterstate}&status=[${statusfilterstate}]`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
          },
        }
      )
        .then((res) => res.json())
        .then((res2) => {
          setdatarawtask(res2.data); // table-related data source
          setdatatasks(res2.data.data); // table main data source
          setloadingtasks(false);
        });
    };

    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [
    loadingcreate,
    isAllowedToGetTaskList,
    searchstate,
    tasktypefilterstate,
    fromdatefilterstate,
    todatefilterstate,
    lokasifilterstate,
    statusfilterstate,
    queryParams.page,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
  ]);

  useEffect(() => {
    if (!isAllowedToGetCompanyLocationList) {
      setloadingstatustaskdata(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllCompanyList`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setdatafilterlokasi(res2.data.children); // "Semua Lokasi" input field
        setstatustaskloc(res2.data.children); // location tree dropdown on "Status Task" card
        setttcloc(res2.data.children); // location tree dropdown on "Tipe Task" card
        setdtloc(res2.data.children); // location tree dropdown on "Deadline Task" card
        setloadingstatustaskdata(false);
      });
  }, [isAllowedToGetCompanyLocationList]);

  useEffect(() => {
    if (!isAllowedToGetStatusTaskList) {
      setloadingstatustaskdata(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getStatusTaskList`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setstatustaskdata(res2.data); // "Status Task" chart's data source
        setloadingstatustaskdata(false);
      });
  }, [isAllowedToGetStatusTaskList]);

  useEffect(() => {
    if (!isAllowedToGetTaskTypeCount) {
      setloadingttcdata(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getTaskTypeCounts`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setttcdata(res2.data); // "Tipe Task Terbanyak" chart's data source
        setloadingttcdata(false);
      });
  }, [isAllowedToGetTaskTypeCount]);

  useEffect(() => {
    if (!isAllowedToGetTaskDeadlineList) {
      setloadingdtdata(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getDeadlineTasks`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setdtdata(res2.data); // "Deadline Task" chart's data source
        setloadingdtdata(false);
      });
  }, [isAllowedToGetTaskDeadlineList]);

  useEffect(() => {
    if (!isAllowedToGetTaskStaffCount) {
      setloadingscdata(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getTaskStaffCounts`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setscdata(res2.data); // "Staff" chart's data source
        setloadingscdata(false);
      });
  }, [isAllowedToGetTaskStaffCount]);

  useEffect(() => {
    if (!isAllowedToGetTaskStaffList) {
      setloadingstaff(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getStaffTaskStatuses`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setdatarawstaff(res2.data); // "Lihat Semua" (semua staff list table)
        setdatastaff(res2.data.data); // "Lihat Semua" (semua staff list table)
        setloadingstaff(false);
      });
  }, [isAllowedToGetTaskStaffList]);

  return (
    <Layout
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathArr}
      st={st}
      prevpath={"admin"}
    >
      <div className="flex flex-col" id="mainWrapper">
        {viewdetailstaff ? (
          <>
            {viewdetailstaff && (
              <div className="">
                <div className="flex flex-col shadow-md rounded-lg bg-white p-5 mb-6">
                  <div className="flex flex-col md:flex-row justify-between md:items-center mb-5">
                    <div className="flex mb-4 md:mb-0">
                      <div
                        className="mr-2 cursor-pointer"
                        onClick={() => {
                          setviewdetailstaff(false);
                        }}
                      >
                        <BackIconSvg size={15} color={`#000000`} />
                      </div>
                      <H1>Semua Staff</H1>
                    </div>
                    <div className="md:w-8/12 flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-2">
                      {intervaldatestafffilter === false && (
                        <div
                          className="mx-2 cursor-pointer flex items-center"
                          onClick={() => {
                            setintervaldatestafffilter((prev) => !prev);
                          }}
                        >
                          <div className="mr-1">
                            <SortAscendingIconSvg size={15} color={`#35763B`} />
                          </div>
                          <p className="mb-0 font-semibold text-sm text-primary100 hover:text-primary75">
                            Interval Tanggal
                          </p>
                        </div>
                      )}
                      {intervaldatestafffilter && (
                        <DatePicker.RangePicker
                          showTime
                          allowEmpty
                          className="datepickerStatus"
                          onChange={(dates, datestrings) => {
                            setintervaldatestaff({
                              from: datestrings[0],
                              to: datestrings[1],
                            });
                            setloadingstaff(true);
                            fetch(
                              `${process.env.NEXT_PUBLIC_BACKEND_URL}/getStaffTaskStatuses?page=${pagestaff}&rows=${rowsstaff}&from=${datestrings[0]}&to=${datestrings[1]}&name=${searcingstaff}`,
                              {
                                method: `GET`,
                                headers: {
                                  Authorization: JSON.parse(initProps),
                                },
                              }
                            )
                              .then((res) => res.json())
                              .then((res2) => {
                                setdatarawstaff(res2.data);
                                setdatastaff(res2.data.data);
                                setloadingstaff(false);
                                datestrings[0] === "" && datestrings[1] === ""
                                  ? setintervaldatestafffilter(false)
                                  : null;
                              });
                          }}
                        />
                      )}
                      <div>
                        <Input
                          // style={{ width: `20rem`, height: `100%` }}
                          placeholder="Nama Staff.."
                          allowClear
                          onChange={(e) => {
                            setsearcingstaff(e.target.value);
                            setloadingstaff(true);
                            fetch(
                              `${process.env.NEXT_PUBLIC_BACKEND_URL}/getStaffTaskStatuses?page=${pagestaff}&rows=${rowsstaff}&name=${e.target.value}&from=${intervaldatestaff.from}&to=${intervaldatestaff.to}`,
                              {
                                method: `GET`,
                                headers: {
                                  Authorization: JSON.parse(initProps),
                                },
                              }
                            )
                              .then((res) => res.json())
                              .then((res2) => {
                                setdatarawstaff(res2.data);
                                setdatastaff(res2.data.data);
                                setloadingstaff(false);
                              });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <TableCustomStaffTask
                      dataSource={datastaff}
                      setDataSource={setdatastaff}
                      columns={columnsStaffTask}
                      loading={loadingstaff}
                      setpraloading={setloadingstaff}
                      pageSize={rowsstaff}
                      total={datarawstaff.total}
                      initProps={initProps}
                      setpage={setpagestaff}
                      pagefromsearch={pagestaff}
                      setdataraw={setdatarawstaff}
                      setsortingstaff={setsortingstaff}
                      searcingstaff={searcingstaff}
                      intervaldatestaff={intervaldatestaff}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-10 gap-x-3 gap-y-6"
            id="wrapper1"
          >
            {/* DEADLINE TASK */}
            <TaskDeadline
              isAllowedToGetTaskDeadlineList={isAllowedToGetTaskDeadlineList}
              canOpenLocationTreeDropdown={canOpenLocationTreeDropdown}
              setdtloctoggle={setdtloctoggle}
              dtloctoggle={dtloctoggle}
              setdtlocstate={setdtlocstate}
              setdtdata={setdtdata}
              setloadingdtdata={setloadingdtdata}
              dtdatefilter={dtdatefilter}
              setdtdatefilter={setdtdatefilter}
              dtdatestate={dtdatestate}
              dtlocstate={dtlocstate}
              dtloc={dtloc}
              setdtdatestate={setdtdatestate}
              loadingdtdata={loadingdtdata}
              dtdata={dtdata}
              initProps={initProps}
            />
            {/* STAFF TASK */}
            <TaskStaff
              isAllowedToGetTaskStaffList={isAllowedToGetTaskStaffList}
              setviewdetailstaff={setviewdetailstaff}
              loadingscdata={loadingscdata}
              scdata={scdata}
            />
            {/* KELOLA TASK */}
            <ManageTask
              canAddNewTask={canAddNewTask}
              setdrawertaskcreate={setdrawertaskcreate}
              setdrawertasktypecreate={setdrawertasktypecreate}
              canAddNewTaskType={canAddNewTaskType}
            />
            {/* STATUS TASK */}
            <TaskStatus
              isAllowedToGetStatusTaskList={isAllowedToGetStatusTaskList}
              canOpenLocationTreeDropdown={canOpenLocationTreeDropdown}
              setstatusloctoggle={setstatusloctoggle}
              statusloctoggle={statusloctoggle}
              setloadingstatustaskdata={setloadingstatustaskdata}
              setstatustaskdata={setstatustaskdata}
              setstatustasklocstate={setstatustasklocstate}
              statustaskloc={statustaskloc}
              setstatustaskdatefilter={setstatustaskdatefilter}
              statustaskdatestate={statustaskdatestate}
              statustaskdatefilter={statustaskdatefilter}
              loadingstatustaskdata={loadingstatustaskdata}
              setstatustaskdatestate={setstatustaskdatestate}
              statustaskdata={statustaskdata}
              statustasklocstate={statustasklocstate}
              initProps={initProps}
            />
            {/* TIPE TASK */}
            <TaskType
              isAllowedToGetTaskTypeCount={isAllowedToGetTaskTypeCount}
              canOpenLocationTreeDropdown={canOpenLocationTreeDropdown}
              setttloctoggle={setttloctoggle}
              ttloctoggle={ttloctoggle}
              setloadingttcdata={setloadingttcdata}
              setttcdata={setttcdata}
              ttcloc={ttcloc}
              loadingttcdata={loadingttcdata}
              ttcdata={ttcdata}
              ttccolorbar={ttccolorbar}
              initProps={initProps}
            />
            {/* TABLE DAFTAR TASK */}
            <TaskAdminTable
              setfetchingtasktypes={setfetchingtasktypes}
              setdatafiltertipetasks={setdatafiltertipetasks}
              searchstate={searchstate}
              setsearchstate={setsearchstate}
              isAllowedToGetTaskList={isAllowedToGetTaskList}
              isAllowedToGetCompanyLocationList={
                isAllowedToGetCompanyLocationList
              }
              isAllowedToSearchTaskType={isAllowedToSearchTaskType}
              tasktypefilterstate={tasktypefilterstate}
              setQueryParams={setQueryParams}
              onKeyPressHandler={onKeyPressHandler}
              queryParams={queryParams}
              fetchingtasktypes={fetchingtasktypes}
              settasktypefilterstate={settasktypefilterstate}
              datafiltertipetasks={datafiltertipetasks}
              todatefilterstate={todatefilterstate}
              fromdatefilterstate={fromdatefilterstate}
              setfromdatefilterstate={setfromdatefilterstate}
              settodatefilterstate={settodatefilterstate}
              setloadingstaff={setloadingstaff}
              setlokasifilterstate={setlokasifilterstate}
              datafilterlokasi={datafilterlokasi}
              lokasifilterstate={lokasifilterstate}
              statusfilterstate={statusfilterstate}
              setstatusfilterstate={setstatusfilterstate}
              onFilterTask={onFilterTask}
              datatasks={datatasks}
              columnsTask={columnsTask}
              loadingtasks={loadingtasks}
              datarawtask={datarawtask}
              initProps={initProps}
            />
          </div>
        )}
      </div>

      <AccessControl hasPermission={[TASK_TYPE_ADD, TASK_TYPES_GET]}>
        <DrawerTaskTypesCreate
          title={"Tambah Tipe Task"}
          visible={drawertasktypecreate}
          onClose={() => {
            setdrawertasktypecreate(false);
          }}
          buttonOkText={"Simpan Tipe Task"}
          initProps={initProps}
          onvisible={setdrawertasktypecreate}
        />
      </AccessControl>

      <AccessControl
        hasPermission={[TASK_ADD, TASK_TYPES_GET, COMPANY_LISTS_GET]}
      >
        <DrawerTaskCreate
          title={"Tambah Task"}
          visible={drawertaskcreate}
          onClose={() => {
            setdrawertaskcreate(false);
          }}
          buttonOkText={"Simpan Task"}
          initProps={initProps}
          onvisible={setdrawertaskcreate}
          loadingcreate={loadingcreate}
          setloadingcreate={setloadingcreate}
        />
      </AccessControl>
    </Layout>
  );
};

export async function getServerSideProps({ req, res }) {
  var initProps = {};
  if (!req.headers.cookie) {
    return {
      redirect: {
        permanent: false,
        destination: "/login",
      },
    };
  }
  const cookiesJSON1 = httpcookie.parse(req.headers.cookie);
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
      initProps,
      dataProfile,
      sidemenu: "201",
    },
  };
}

export default TaskIndex;
