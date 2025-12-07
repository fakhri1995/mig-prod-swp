import {
  ExclamationCircleFilled,
  LoadingOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import {
  Button,
  Input,
  Modal,
  Select,
  Table,
  Tooltip,
  notification,
} from "antd";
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
  COMPANY_CLIENTS_GET,
  SERVICE_AGREEMENT_CREATE,
  SERVICE_AGREEMENT_DELETE,
  SERVICE_AGREEMENT_LIST,
  SERVICE_AGREEMENT_UPDATE,
  SERVICE_STATUS_GET,
  SERVICE_TYPE_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import { ArchiveWarningIconSvg, CheckIconSvg } from "../../../components/icon";
import Layout from "../../../components/layout-dashboard";
import st from "../../../components/layout-dashboard-management.module.css";
import ServiceAgreementActionMenu from "../../../components/screen/company/ServiceAgreementActionMenu";
import httpcookie from "cookie";

function ServiceAgreementIndex({ initProps, dataProfile, sidemenu }) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetServiceType = hasPermission(SERVICE_TYPE_GET);
  const isAllowedToAddServiceAgreement = hasPermission(
    SERVICE_AGREEMENT_CREATE
  );
  const isAllowedToGetServiceAgreement = hasPermission(SERVICE_AGREEMENT_LIST);
  const isAllowedToGetServiceStatus = hasPermission(SERVICE_STATUS_GET);
  const isAllowedToGetCompanyClient = hasPermission(COMPANY_CLIENTS_GET);
  const isAllowedToUpdateServiceAgreement = hasPermission(
    SERVICE_AGREEMENT_UPDATE
  );
  const isAllowedToDeleteServiceAgreement = hasPermission(
    SERVICE_AGREEMENT_DELETE
  );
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
    service_type_id: withDefault(NumberParam, undefined),
    status_id: withDefault(NumberParam, undefined),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
  });
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [showDrawerAdd, setShowDrawerAdd] = useState(false);
  const [showDrawerEdit, setShowDrawerEdit] = useState(false);
  const [idCompany, setIdCompany] = useState(null);
  const [showModalArchive, setShowModalArchive] = useState(false);
  const [dataServiceStatus, setDataServiceStatus] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [loadingGetCompany, setLoadingGetCompany] = useState(false);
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
  const [recordActive, setRecordActive] = useState(null);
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
      sorter: true,
      render: (text, record, index) => {
        return {
          children: (
            <div className="xl:w-40">
              {record?.companyclient?.name ? record?.companyclient?.name : ""}
            </div>
          ),
        };
      },
    },
    {
      title: "Service Details",
      key: "servicetype",
      // width: 200,
      // sorter: true,
      dataIndex: "servicetype",
      render: (text, record, index) => {
        return {
          children: (
            <div>
              <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
                {record?.service_name ?? "-"}
              </p>
              <p className={"text-[#808080] text-xs/5 font-inter font-medium"}>
                {record.servicetype?.name}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Start Date",
      key: "start_date",
      sorter: true,
      dataIndex: "start_date",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {moment(record?.start_date).format("DD MMMM YYYY")}
            </p>
          ),
        };
      },
    },
    {
      title: "Finish Date",
      key: "end_date",
      sorter: true,
      dataIndex: "end_date",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {moment(record?.end_date).format("DD MMMM YYYY")}
            </p>
          ),
        };
      },
    },
    {
      title: "Description",
      key: "service_description",
      dataIndex: "service_description",
      render: (text, record, index) => {
        return {
          children: (
            <Tooltip
              overlayInnerStyle={{
                width: 377, // px
                color: "#000",
                whiteSpace: "normal", // biar teksnya wrap
              }}
              color="white"
              placement="bottomRight"
              title={
                <div className={"p-4"}>
                  <p
                    className={
                      "mb-2 text-[#4D4D4D] text-xs/5 font-inter font-bold"
                    }
                  >
                    Service Description
                  </p>
                  <p
                    className={
                      "text-[#4D4D4D] text-xs/5 font-inter font-normal"
                    }
                  >
                    {record?.service_description}
                  </p>
                </div>
              }
            >
              <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
                {limitChars(record?.service_description, 20)}
              </p>
            </Tooltip>
          ),
        };
      },
    },
    {
      title: "Created By",
      key: "created_by",
      dataIndex: "created_by",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {
                record?.servicestatushistory[
                  record?.servicestatushistory.length - 1
                ]?.changed_by?.name
              }
            </p>
          ),
        };
      },
    },
    {
      title: "Created At",
      key: "created_by",
      dataIndex: "created_by",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {moment(
                record?.servicestatushistory[
                  record?.servicestatushistory.length - 1
                ]?.changed_at
              ).format("DD MMMM YYYY HH:mm")}
            </p>
          ),
        };
      },
    },
    {
      title: "Changed By",
      key: "created_by",
      dataIndex: "created_by",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {record?.servicestatushistory[0]?.changed_by?.name}
            </p>
          ),
        };
      },
    },
    {
      title: "Changed At",
      key: "created_by",
      dataIndex: "created_by",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 text-[#4D4D4D] font-normal font-inter"}>
              {moment(record?.servicestatushistory[0]?.changed_at).format(
                "DD MMMM YYYY HH:mm"
              )}
            </p>
          ),
        };
      },
    },
    {
      title: "Status",
      key: "latest_status",
      dataIndex: "latest_status",
      render: (text, record, index) => {
        if (record.latest_status)
          return renderStatus(record.latest_status.servicestatus.name);
        else return "-";
      },
    },
    {
      title: "Action",
      key: "button_action",
      render: (text, record) => {
        return {
          children: (
            <ServiceAgreementActionMenu
              handleArchive={handleArchive}
              record={record}
              isAllowUpdate={isAllowedToUpdateServiceAgreement}
              isAllowArchive={isAllowedToDeleteServiceAgreement}
              setRecordActive={setRecordActive}
            />
          ),
        };
      },
    },
  ];
  const [datatable, setdatatable] = useState([]);
  const pageBreadcrumbValue = [
    // { name: "Company", hrefValue: "/company/clients" },
    { name: "Service Agreement" },
  ];

  const limitChars = (text, max = 20) => {
    if (!text) return "";
    return text.length > max ? text.slice(0, max) + "..." : text;
  };

  const renderStatus = (status) => {
    // console.log("status ", status);
    if (status == "Closed") {
      return (
        <div className="bg-[#E6E6E6] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#4D4D4D] text-xs/5 font-inter font-medium"}>
            Closed
          </p>
        </div>
      );
    } else if (status == "Active") {
      return (
        <div className="bg-[#8000801A] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#800080] text-xs/5 font-inter font-medium"}>
            Active
          </p>
        </div>
      );
    } else if (status == "Draft") {
      return (
        <div className="bg-[#F3F3F3] w-[90px] h-6 flex justify-center items-center rounded-[5px]">
          <p className={"text-[#4D4D4D] text-xs/5 font-inter font-medium"}>
            Draft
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
    isAllowedToGetServiceAgreement,
    searchingFilterWorkingDays,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
    queryParams.client_id,
    queryParams.service_type_id,
    queryParams.status_id,
    isRefresh != -1,
  ]);

  useEffect(() => {
    getClientList();
    getServiceType();
    getServiceStatus();
  }, []);

  const addService = () => {
    rt.push(`/company/serviceagreement/create`);
  };

  const fetchData = async () => {
    if (!isAllowedToGetServiceAgreement) {
      permissionWarningNotification("Get", "Service Agreement");
      // setloaddatatable(false);
      return;
    }
    const payload = QueryString.stringify(queryParams, {
      addQueryPrefix: true,
    });

    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getServiceAgreementList${payload}&keyword=${searchingFilterWorkingDays}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        // console.log("isinya ", res2.data);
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

  const getServiceStatus = () => {
    if (!isAllowedToGetServiceStatus) {
      permissionWarningNotification("Get", "Service Status");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceStatus`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceStatus(res2.data);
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
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteServiceAgreement`, {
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
            message: `Archive ${recordActive?.service_name} Success.`,
            duration: 3,
          });
        } else {
          notification.error({
            message: `Archive ${recordActive?.service_name} Failed.. ${response2.message}`,
            duration: 3,
          });
        }
        setLoadingDelete(false);
      })
      .catch((err) => {
        notification.error({
          message: `Archive ${recordActive?.service_name} Failed. ${err.response}`,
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

  const getServiceType = () => {
    if (!isAllowedToGetServiceType) {
      permissionWarningNotification("Get", "Service Type");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceType`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceType(res2.data);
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
      <div className="flex flex-col w-full rounded-[10px] border border-neutrals70 shadow-desktopCard bg-white overflow-x-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between px-4 pt-4 pb-3 border-b">
          <h4 className="text-[14px] leading-6 text-mono30 font-bold mb-2 md:mb-0">
            Service List
          </h4>
          <div className={"flex gap-4"}>
            {/* <div
              className={
                "bg-[#F3F3F3] rounded-[5px] h-8 w-8 flex justify-center items-center hover:cursor-pointer"
              }
            >
              <ArchiveIconSvg size={16} color={"#808080"} />
            </div> */}
            {isAllowedToAddServiceAgreement && (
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
                Create Service
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:justify-between w-full px-4 md:items-center mb-4 border-b py-3">
          <div className="w-full md:w-2/5">
            <Input
              defaultValue={searchingFilterWorkingDays}
              style={{ width: `100%` }}
              placeholder="Search "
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
              name={`service_type`}
              // defaultValue={queryParams.contract_status_ids}
              // disabled={!isAllowedToGetRoleTypeList}
              placeholder="Service Type"
              style={{ width: `100%` }}
              onChange={(value) => {
                setQueryParams({
                  service_type_id: value,
                  page: 1,
                });
              }}
              optionFilterProp="children"
            >
              {dataServiceType?.map((service) => (
                <Select.Option value={service.id}>
                  <p>{service.name}</p>
                </Select.Option>
              ))}
            </Select>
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
              {dataServiceStatus?.map((status) => (
                <Select.Option key={status.id} value={status.id}>
                  <p>{status.name}</p>
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>
        <div className="px-4 w-full">
          <Table
            className={" w-full"}
            dataSource={datatable}
            columns={columnWorkDay}
            rowKey={(record) => record.id}
            loading={loading}
            scroll={{ x: 1500 }}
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
                  rt.push(`/company/serviceagreement/${record.id}`);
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
                Archive Service?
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
          <p className={"text-xs/6 font-inter text-[#4D4D4D]"}>
            Are you sure you want to archive this service{" "}
            <span className="font-bold">{recordActive?.service_name}</span> ?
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
      sidemenu: "serviceagreement",
    },
  };
}

export default ServiceAgreementIndex;
