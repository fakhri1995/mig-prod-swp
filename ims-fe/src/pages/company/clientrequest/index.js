import { LoadingOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { Button, Input, Modal, Select, Table, notification } from "antd";
import moment from "moment";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import Link from "next/link";
import { useRouter } from "next/router";
import QueryString from "qs";
import { useEffect, useRef, useState } from "react";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import {
  CLIENT_REQUEST_CREATE,
  CLIENT_REQUEST_DELETE,
  CLIENT_REQUEST_LIST,
  CLIENT_REQUEST_STATUS_GET,
  CLIENT_REQUEST_UPDATE,
  COMPANY_CLIENTS_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import {
  ArchiveWarningIconSvg,
  CalendarLineIconSvg,
  CheckIconSvg,
} from "../../../components/icon";
import Layout from "../../../components/layout-dashboard";
import st from "../../../components/layout-dashboard-management.module.css";
import RequestClientActionMenu from "../../../components/screen/company/RequestClientActionMenu";
import httpcookie from "cookie";

function ClientRequestIndex({ initProps, dataProfile, sidemenu }) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetClientRequestList = hasPermission(CLIENT_REQUEST_LIST);
  const isAllowedToAddClientRequest = hasPermission(CLIENT_REQUEST_CREATE);
  const isAllowedToGetServiceStatus = hasPermission(CLIENT_REQUEST_STATUS_GET);
  const isAllowedToUpdateClientRequest = hasPermission(CLIENT_REQUEST_UPDATE);
  const isAllowedToArchiveClientRequest = hasPermission(CLIENT_REQUEST_DELETE);
  const isAllowedToGetCompanyClient = hasPermission(COMPANY_CLIENTS_GET);
  const rt = useRouter();

  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 1);
  pathTitleArr.splice(1, 1, "Workday Schedule");
  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
    client_id: withDefault(NumberParam, undefined),
    priority_id: withDefault(NumberParam, undefined),
    status_id: withDefault(NumberParam, undefined),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
  });
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [showDrawerAdd, setShowDrawerAdd] = useState(false);
  const [showDrawerEdit, setShowDrawerEdit] = useState(false);
  const [idCompany, setIdCompany] = useState(null);
  const [showModalArchive, setShowModalArchive] = useState(false);
  const [dataClientRequestStatus, setDataClientRequestStatus] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [loadingGetCompany, setLoadingGetCompany] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [datatable, setdatatable] = useState([]);
  const [recordActive, setRecordActive] = useState(null);
  const [dataRawWorkDay, setDataRawWorkDay] = useState({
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
  const [dataServiceType, setDataServiceType] = useState([]);
  const [searchingFilterWorkingDays, setSearchingFilterWorkingDays] =
    useState("");
  const [loading, setLoading] = useState(false);
  const [isRefresh, setIsRefresh] = useState(-1);
  const columnWorkDay = [
    {
      title: "No",
      key: "num",
      dataIndex: "num",
      render: (text, record, index) => {
        return {
          children: (
            <div className="flex justify-center">
              {dataRawWorkDay?.from + index}
            </div>
          ),
        };
      },
    },
    {
      title: "Client",
      key: "client_id",
      dataIndex: "client_id",
      width: 164,
      sorter: true,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record?.companyclientrequest?.name}
              </p>
              <p className={"text-xs/5 font-inter font-medium text-[#808080]"}>
                {record?.client_request_code}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Service Request",
      key: "service_request",
      dataIndex: "service_request",
      width: 210,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record?.service_agreement?.service_name}
              </p>
              <p className={"text-xs/5 font-inter font-medium text-[#808080]"}>
                {record?.service_catalogue?.catalogue_name}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Quantity",
      key: "quantity",
      dataIndex: "quantity",
      width: 90,
      render: (text, record, index) => {
        return {
          children: (
            <div
              className={"bg-[#00589F1A] px-2.5 w-max py-0.5 rounded-[100px]"}
            >
              <p className={"text-sm/6 font-inter font-bold text-[#00589F]"}>
                {record?.quantity_fulfilled}/{record.quantity}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Request Date",
      key: "request_date",
      dataIndex: "request_date",
      width: 145,
      sorter: true,
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 font-inter font-regular text-mono30"}>
              {moment(record.request_date).format("DD MMMM YYYY")}
            </p>
          ),
        };
      },
    },
    {
      title: "Deadline Date",
      key: "deadline_date",
      dataIndex: "deadline_date",
      width: 145,
      sorter: true,
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 font-inter font-regular text-mono30"}>
              {moment(record.deadline_date).format("DD MMMM YYYY")}
            </p>
          ),
        };
      },
    },
    {
      title: "Priorit",
      key: "priority",
      dataIndex: "priority",
      width: 122,
      render: (text, record, index) => {
        return renderPriority(record.clientrequestpriority?.name);
      },
    },
    {
      title: "Status",
      key: "status",
      dataIndex: "status",
      width: 122,
      render: (text, record, index) => {
        return renderStatus(record.latest_status?.clientrequeststatus?.name);
      },
    },
    {
      title: "Client PIC",
      key: "pic_name",
      dataIndex: "pic_name",
      width: 152,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record?.pic_name}
              </p>
              <p className={"text-xs/5 font-inter font-medium text-[#808080]"}>
                {record?.phone_number}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Created By",
      key: "created_by",
      dataIndex: "created_by",
      width: 210,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record.created_by_user?.name}
              </p>
              <div className="flex gap-1">
                <CalendarLineIconSvg />
                <p
                  className={"text-xs/5 font-inter font-medium text-[#808080]"}
                >
                  {moment(record.created_at).format("DD MMMM YYYY")}
                </p>
              </div>
            </div>
          ),
        };
      },
    },
    {
      title: "Last Update",
      key: "updated_by",
      dataIndex: "updated_by",
      width: 210,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record?.updated_by_user?.name}
              </p>
              <div className="flex gap-1">
                <CalendarLineIconSvg />
                <p
                  className={"text-xs/5 font-inter font-medium text-[#808080]"}
                >
                  {moment(record.updated_at).format("DD MMMM YYYY")}
                </p>
              </div>
            </div>
          ),
        };
      },
    },

    {
      title: "Action",
      key: "button_action",
      render: (text, record) => {
        return {
          children: (
            <RequestClientActionMenu
              handleArchive={handleArchive}
              record={record}
              isAllowArchive={isAllowedToArchiveClientRequest}
              isAllowUpdate={isAllowedToUpdateClientRequest}
              setRecordActive={setRecordActive}
            />
          ),
        };
      },
    },
  ];
  const pageBreadcrumbValue = [
    // { name: "Company", hrefValue: "/company/clients" },
    { name: "Client Request" },
  ];

  const renderPriority = (priority) => {
    if (priority == "High") {
      return (
        <div className="bg-[#F5851E1A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#BF4A40] text-xs/5 font-inter font-medium"}>
            High
          </p>
        </div>
      );
    } else if (priority == "Low") {
      return (
        <div className="bg-[#00589F1A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#00589F] text-xs/5 font-inter font-medium"}>
            Low
          </p>
        </div>
      );
    } else if (priority == "Medium") {
      return (
        <div className="bg-[#F5851E1A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#F5851E] text-xs/5 font-inter font-medium"}>
            Medium
          </p>
        </div>
      );
    } else if (priority == "Urgent") {
      return (
        <div className="bg-[#8000801A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#800080] text-xs/5 font-inter font-medium"}>
            Urgent
          </p>
        </div>
      );
    }
  };
  const renderStatus = (status) => {
    if (status == "In Progress") {
      return (
        <div className="bg-[#8000801A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#800080] text-xs/5 font-inter font-medium"}>
            In Progress
          </p>
        </div>
      );
    } else if (status == "Closed") {
      return (
        <div className="bg-[#E6E6E6] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-mono30 text-xs/5 font-inter font-medium"}>
            Closed
          </p>
        </div>
      );
    } else if (status == "On Hold") {
      return (
        <div className="bg-[#F5851E1A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#F5851E] text-xs/5 font-inter font-medium"}>
            On Hold
          </p>
        </div>
      );
    } else {
      return (
        <div className="bg-[#F5851E1A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#F5851E] text-xs/5 font-inter font-medium"}>
            {status}
          </p>
        </div>
      );
    }
  };
  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 500);

    return () => clearTimeout(timer);
  }, [
    queryParams.page,
    searchingFilterWorkingDays,
    queryParams.client_id,
    queryParams.priority_id,
    queryParams.status_id,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
    isRefresh != -1,
  ]);

  useEffect(() => {
    getClientList();
    // getServiceType();
    getClientRequestStatus();
  }, []);

  const addService = () => {
    rt.push(`/company/clientrequest/create`);
  };

  const fetchData = async () => {
    if (!isAllowedToGetClientRequestList) {
      permissionWarningNotification("Get", "Client Request List");
      // setloaddatatable(false);
      return;
    }
    const payload = QueryString.stringify(queryParams, {
      addQueryPrefix: true,
    });
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientRequestList${payload}&keyword=${searchingFilterWorkingDays}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataRawWorkDay(res2.data);
          setdatatable(res2.data.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const getClientRequestStatus = () => {
    if (!isAllowedToGetServiceStatus) {
      permissionWarningNotification("Get", "Client Request Status");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllClientRequestStatus`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataClientRequestStatus(res2.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const [rowstate, setrowstate] = useState(0);

  const Datastatuses = [
    {
      id: 1,
      name: "Active",
    },
    {
      id: 2,
      name: "Close",
    },
    {
      id: 3,
      name: "Draft",
    },
  ];

  const handleArchive = () => {
    setShowModalArchive(true);
  };

  const handleOk = () => {
    setLoadingDelete(true);
    const payload = {
      id: Number(recordActive?.id),
    };
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteClientRequest`, {
      method: "DELETE",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => response.json())
      .then((response2) => {
        if (response2.success) {
          fetchData();
          setShowModalArchive(false);
          // setRecordActive(null)
          notification.success({
            message: `Archive ${recordActive?.service_agreement?.service_name} Success.`,
            duration: 3,
          });
        } else {
          notification.error({
            message: `Archive ${recordActive?.service_agreement?.service_name} Failed.. ${response2.message}`,
            duration: 3,
          });
        }
        setLoadingDelete(false);
      })
      .catch((err) => {
        notification.error({
          message: `Archive ${recordActive?.service_agreement?.service_name} Failed. ${err.response}`,
          duration: 3,
        });
        setLoadingDelete(false);
      });
  };
  const handleCancel = () => setShowModalArchive(false);

  const getClientList = () => {
    if (!isAllowedToGetCompanyClient) {
      permissionWarningNotification("Get", "Company Client");
      // setloaddatatable(false);
      return;
    }
    setLoadingGetCompany(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyClientList?with_mig=true`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setCompanyList(res2.data);
        setLoadingGetCompany(false);
      });
  };

  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathArr}
      fixedBreadcrumbValues={pageBreadcrumbValue}
      st={st}
    >
      {/* <div className="lg:col-span-3 flex flex-col px-4 pt-3 pb-0 border-neutrals70 bg-white">
        <Calendar
          fullscreen={true}
          // headerRender={headerRender}
          dateFullCellRender={dateFullCellRender}
        />
      </div> */}
      <div className="lg:col-span-3 flex flex-col rounded-[10px] border border-neutrals70 shadow-desktopCard bg-white">
        <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between px-4 pt-4 pb-3 border-b">
          <h4 className="text-[14px] leading-6 text-mono30 font-bold mb-2 md:mb-0">
            Request List
          </h4>
          <div className={"flex gap-4"}>
            {isAllowedToAddClientRequest && (
              <Button
                type={"primary"}
                onClick={() => addService()}
                className="btn btn-sm text-white font-semibold px-4 py-2 border 
                        bg-primary100 hover:bg-primary75 border-primary100 
                        hover:border-primary75 focus:bg-primary100 focus:border-primary100 
                        flex-nowrap w-full md:w-fit"
                icon={
                  <PlusCircleOutlined
                    style={{ fontSize: 16, color: "#FFFFFF" }}
                  />
                }
              >
                Add Client Request
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:justify-between w-full px-4 md:items-center mb-4 border-b py-3">
          <div className="w-full md:w-2/5">
            <Input
              defaultValue={searchingFilterWorkingDays}
              style={{ width: `100%` }}
              placeholder="Search Request"
              allowClear
              onChange={(e) => {
                setSearchingFilterWorkingDays(e.target.value);
                setQueryParams({ page: 1 });
              }}
              //   onChange={(e) => {
              //     setSearchingFilterRecruitments(e.target.value);
              //     setQueryParams({ page: 1 });
              //   }}
              //   onKeyPress={onKeyPressHandler}
              //   disabled={!isAllowedToGetRecruitments}
            />
          </div>
          <div className="w-1/5">
            <Select
              allowClear
              name={`client`}
              // defaultValue={queryParams.contract_status_ids}
              // disabled={!isAllowedToGetRoleTypeList}
              placeholder="Select Client"
              style={{ width: `100%` }}
              onChange={(value) => {
                setQueryParams({
                  client_id: value,
                  page: 1,
                });
              }}
              optionFilterProp="children"
            >
              {companyList?.map((company) => (
                <Select.Option key={company.id} value={company.id}>
                  {company.name}
                </Select.Option>
              ))}
            </Select>
          </div>
          <div className="w-1/5">
            <Select
              allowClear
              name={`priority`}
              // defaultValue={queryParams.contract_status_ids}
              // disabled={!isAllowedToGetRoleTypeList}
              placeholder="Select Priority"
              style={{ width: `100%` }}
              onChange={(value) => {
                setQueryParams({
                  priority_id: value,
                  page: 1,
                });
              }}
              options={[
                { value: 1, label: "Urgent" },
                { value: 2, label: "High" },
                { value: 3, label: "Medium" },
                { value: 4, label: "Low" },
              ]}
              optionFilterProp="children"
            />
          </div>
          <div className="w-1/5">
            <Select
              allowClear
              name={`status`}
              // defaultValue={queryParams.contract_status_ids}
              // disabled={!isAllowedToGetRoleTypeList}
              placeholder="Select status"
              style={{ width: `100%` }}
              onChange={(value) => {
                setQueryParams({
                  status_id: value,
                  page: 1,
                });
              }}
              optionFilterProp="children"
            >
              {dataClientRequestStatus?.map((status) => (
                <Select.Option key={status.id} value={status.id}>
                  <p>{status.name}</p>
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
        <div className={"px-4"}>
          <Table
            dataSource={datatable}
            columns={columnWorkDay}
            rowKey={(record) => record.id}
            loading={loading}
            scroll={{ x: "max-content" }}
            pagination={{
              current: queryParams.page,
              pageSize: queryParams.rows,
              total: dataRawWorkDay?.total,
              showSizeChanger: true,
            }}
            onChange={(pagination, filters, sorter, extra) => {
              const sortTypePayload =
                sorter.order === "ascend"
                  ? "asc"
                  : sorter.order === "descend"
                  ? "desc"
                  : undefined;

              setQueryParams({
                sort_type: sortTypePayload,
                sort_by:
                  sortTypePayload === undefined ? undefined : sorter.field,
                page: pagination.current,
                rows: pagination.pageSize,
              });
            }}
            onRow={(record, rowIndex) => {
              return {
                //   onMouseOver: () => {
                //     setrowstate(record.id);
                //   },
                onClick: () => {
                  rt.push(`/company/clientrequest/${record.id}`);
                },
              };
            }}
            rowClassName={(record, idx) => {
              return `${record.id === rowstate && `cursor-pointer`}
                        }`;
            }}
          />
        </div>
        <Modal
          title={
            <div className="flex items-center space-x-2">
              <ArchiveWarningIconSvg color={"#00589F"} />
              <p
                className={"text-sm/6 font-semibold font-inter text-[#4D4D4D]"}
              >
                Archive Client Request?
              </p>
            </div>
          }
          open={showModalArchive}
          onCancel={handleCancel}
          footer={
            <div className="flex justify-end gap-3">
              <div
                onClick={handleCancel}
                className={
                  "border w-[82px] h-[32px] border-[#808080] rounded-[5px] hover:cursor-pointer flex justify-center items-center"
                }
              >
                <p
                  className={"text-[#808080] text-sm/4 font-roboto font-medium"}
                >
                  Cancel
                </p>
              </div>
              <div
                onClick={handleOk}
                className={
                  "rounded-[5px] bg-[#00589F] flex items-center justify-center gap-1.5 w-[133px] h-[32px] hover:cursor-pointer"
                }
              >
                {loadingDelete ? (
                  <LoadingOutlined />
                ) : (
                  <CheckIconSvg size={16} color={"white"} />
                )}
                <p className={"text-sm/4 font-roboto font-medium text-white"}>
                  Yes, Archive
                </p>
              </div>
            </div>
          }
        >
          {console.log("isi record activie ", recordActive)}
          <p className={"text-xs/6 font-inter text-[#4D4D4D]"}>
            Are you sure you want to archive this client request{" "}
            <span className="font-bold">
              {recordActive?.service_agreement?.service_name}
            </span>{" "}
            ?
          </p>
        </Modal>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ req, res }) {
  var initProps = {};
  const reqBody = {
    page: 1,
    rows: 50,
    order_by: "asc",
  };
  if (req && req.headers) {
    const cookies = req.headers.cookie;
    if (!cookies) {
      res.writeHead(302, { Location: "/login" });
      res.end();
    }
    if (typeof cookies === "string") {
      const cookiesJSON = httpcookie.parse(cookies);
      initProps = cookiesJSON.token;
    }
  }
  const resourcesGP = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/detailProfile`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
    }
  );
  const resjsonGP = await resourcesGP.json();
  const dataProfile = resjsonGP;
  return {
    props: {
      initProps,
      dataProfile,
      // dataCompanyList,
      // dataLocations,
      sidemenu: "clientrequest",
    },
  };
}

export default ClientRequestIndex;
