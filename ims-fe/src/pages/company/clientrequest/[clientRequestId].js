import { MailOutlined } from "@ant-design/icons";
import {
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
  notification,
} from "antd";
import moment from "moment";
import { useRouter } from "next/router";
import { act, useEffect, useMemo, useState } from "react";

// import enUS from 'antd/es/calendar/locale/en_US';
import { useAccessControl } from "contexts/access-control";

import {
  CLIENT_REQUEST_DETAIL,
  CLIENT_REQUEST_STATUS_GET,
  NOTES_CLIENT_REQUEST_GET,
} from "lib/features";

import {
  ArrowLeftIconSvg,
  CalendarStatIconSvg,
  CheckIconSvg,
  EditCatalogueIconSvg,
  OneUserIconSvg,
  PhoneCallIconSvg,
  PlusNoteIconSvg,
} from "../../../components/icon";
import Layout from "../../../components/layout-dashboard";
import st from "../../../components/layout-dashboard-management.module.css";
import ModalAddNoteClientRequest from "../../../components/modal/company/modalAddNoteClientRequest";
import ModalEditClientRequest from "../../../components/modal/company/modalEditClientRequest";
import DetailAgreement from "../../../components/screen/company/serviceagreement/DetailAgreement";
import { generateStaticAssetUrl, momentFormatDate } from "../../../lib/helper";
import httpcookie from "cookie";

const ClientRequestDetail = ({
  initProps,
  dataProfile,
  sidemenu,
  clientRequestId,
}) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetClientRequestDetail = hasPermission(
    CLIENT_REQUEST_DETAIL
  );
  const isAllowedToGetClientRequestStatus = hasPermission(
    CLIENT_REQUEST_STATUS_GET
  );
  const isAllowedToGetNotesClientRequest = hasPermission(
    NOTES_CLIENT_REQUEST_GET
  );
  const tok = initProps;
  const rt = useRouter();
  const pathArr = rt.pathname.split("/").slice(1);
  const [instanceForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState(null);
  const [showModalClientRequest, setShowModalEditClientRequest] =
    useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [showDetailCatalogue, setShowDetailCatalogue] = useState(false);
  const [showModalNotes, setShowModalNotes] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [recordActive, setRecordActive] = useState(null);
  const [dataProjectNotes, setDataProjectNotes] = useState([]);
  const [dataLogs, setDataLogs] = useState([]);
  const [dataDetail, setDataDetail] = useState(null);
  const [dataStatus, setDataStatus] = useState(null);
  const [dataClientRequestStatus, setDataClientRequestStatus] = useState([]);
  const [loadingProjectNotes, setLoadingProjectNotes] = useState(false);
  const [quantityFulfilled, setQuantityFulfilled] = useState(0);
  const statusTransitions = {
    Open: ["Open", "In Progress", "Cancelled"],
    "In Progress": ["In Progress", "Suspended", "Done", "Cancelled"],
    Suspended: ["Suspended", "In Progress", "Cancelled"],
    Done: ["Done", "In Progress", "Closed"],
    Cancelled: ["Cancelled", "In Progress", "Closed"],
    Closed: [],
  };
  const [dataRawProjectNotes, setDataRawProjectNotes] = useState({
    current_page: "",
    data: [],
    first_page_url: "",
    from: 1,
    last_page: null,
    last_page_url: "",
    next_page_url: "",
    path: "",
    per_page: null,
    prev_page_url: null,
    to: null,
    total: null,
  });
  const [pageProjectNotes, setPageProjectNotes] = useState(1);
  const [dataRawLogs, setDataRawLogs] = useState({
    current_page: "",
    data: [],
    first_page_url: "",
    from: 1,
    last_page: null,
    last_page_url: "",
    next_page_url: "",
    path: "",
    per_page: null,
    prev_page_url: null,
    to: null,
    total: null,
  });
  const [pageLog, setPageLog] = useState(1);
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 1);
  pathTitleArr.splice(1, 1, "Detail Company");
  const [dataActivity, setDataActivity] = useState([
    {
      id: 1,
      nama: "Udin",
      notes:
        "<p className={'text-[#4D4D4D]'}>Changed status from <span className={'font-bold'}>On Going</span> became Closed</p>",
      tanggal: "Hari ini,10:00",
    },
    {
      id: 2,
      nama: "Hadi",
      notes: "<p>Create client request Durianpay</p>",
      tanggal: "Hari ini,10:00",
    },
  ]);
  const breadcrumbValues = useMemo(() => {
    const pageBreadcrumbValue = [
      { name: "Client Request", hrefValue: "/company/clientrequest" },
      { name: "Request Details" },
    ];

    // if (companyName) {
    //   pageBreadcrumbValue.push({ name: companyName });
    // }

    return pageBreadcrumbValue;
  }, [companyName]);

  useEffect(() => {
    fetchDataDetail();
    getClientRequestStatus();
  }, []);

  useEffect(() => {
    getNotesAgreement(pageProjectNotes);
  }, [pageProjectNotes]);

  useEffect(() => {
    getDataLogs(pageLog);
  }, [pageLog]);

  const getNotesAgreement = (pages) => {
    if (!isAllowedToGetNotesClientRequest) {
      permissionWarningNotification("Get", "Notes Client Request");
      // setloaddatatable(false);
      return;
    }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getNotesByClientRequest?page=${pages}&rows=3&client_request_id=${clientRequestId}`,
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
          setDataRawProjectNotes(res2.data);
          setDataProjectNotes(res2.data.data);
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

  const getDataLogs = (pages) => {
    if (!isAllowedToGetNotesClientRequest) {
      permissionWarningNotification("Get", "Notes Client Request");
      // setloaddatatable(false);
      return;
    }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientRequestActivityLog?page=${pages}&rows=3&client_request_id=${clientRequestId}`,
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
          // console.log('get activity log ', res2.data)
          setDataRawLogs(res2.data);
          setDataLogs(res2.data.data);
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

  const fetchDataDetail = async () => {
    try {
      if (!isAllowedToGetClientRequestDetail) {
        permissionWarningNotification("Get", "Client Request Detail");
        // setloaddatatable(false);
        return;
      }
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientRequestDetail?id=${clientRequestId}`,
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
          setDataDetail(res2.data);
          setQuantityFulfilled(res2.data?.quantity_fulfilled ?? 0);
          instanceForm.setFieldsValue({
            fulfilled: Number(res2.data.quantity_fulfilled),
          });
          if (res2.data.latest_status) {
            instanceForm.setFieldValue(
              "status",
              Number(res2.data.latest_status?.client_request_status_id)
            );

            setDataStatus({
              id: res2.data.latest_status.client_request_status_id,
              name: res2.data.latest_status.clientrequeststatus.name,
            });
          }
          instanceForm.setFieldValue("priority", Number(res2.data.priority_id));
          instanceForm.setFieldValue(
            "requirement_details",
            res2.data?.requirement_details
          );
        });
    } catch (err) {
      // setError(err.message || "Something went wrong");
    } finally {
      // setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowModalEditClientRequest(false);
  };

  const handleCancelNote = () => {
    setShowModalNotes(false);
  };

  const handleGetNotes = () => {
    getNotesAgreement(1);
  };

  const getClientRequestStatus = () => {
    if (!isAllowedToGetClientRequestStatus) {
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

  const getAllowedStatusOptions = (currentStatusName) => {
    const allowedNames = statusTransitions[currentStatusName] || [];

    return dataClientRequestStatus
      .filter((s) => allowedNames.includes(s.name))
      .map((s) => ({
        label: s.name,
        value: s.id, // ini dipakai sebagai value dropdown kamu
      }));
  };

  const handleUpdateClientRequest = async () => {
    try {
      const values = await instanceForm.validateFields();
      if (values) {
        if (
          Number(dataDetail?.priority_id) == Number(values.priority) &&
          Number(dataDetail.latest_status?.client_request_status_id) ==
            Number(values.status) &&
          dataDetail.requirement_details == values.requirement_details &&
          Number(dataDetail?.quantity_fulfilled) == Number(quantityFulfilled)
        ) {
          notification.warning({
            message: `Tidak Ada Perubahan Data, Data Tidak bisa diupdate`,
            duration: 2,
          });
        } else {
          const payload = {
            quantity_fulfilled: values.fulfilled,
            priority_id: values.priority,
            status_id: values.status,
            requirement_details: values.requirement_details,
          };
          fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/updateClientRequest?id=${clientRequestId}`,
            {
              method: "PUT",
              headers: {
                Authorization: JSON.parse(initProps),
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            }
          )
            .then((response) => response.json())
            .then((response2) => {
              setLoadingCreate(false);
              if (response2.status == 200) {
                instanceForm.resetFields();
                fetchDataDetail();
                notification.success({
                  message: `Client Request has successfully updated`,
                  duration: 1,
                  onClose: () => {
                    // rt.push("/company/clientrequest/");
                  },
                });
              } else {
                notification.error({
                  message: `Update Client Request has failed. ${response2.message}`,
                  duration: 1,
                });
              }
            })
            .catch((err) => {
              setLoadingCreate(false);
              notification.error({
                message: `Update Client Request has failed. ${err.response}`,
                duration: 1,
              });
            });
        }
      }
    } catch (errorInfo) {
      console.log("❌ Form invalid:", errorInfo);
    }
  };

  const handleEditClientRequest = () => {
    rt.push(`/company/clientrequest/update/${clientRequestId}`);
  };

  const handleQuantityFulfilled = (value) => {
    setQuantityFulfilled(value);
    instanceForm.setFieldValue("fulfilled", value);
  };

  return (
    <Layout
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathTitleArr}
      st={st}
      idpage={clientRequestId}
      fixedBreadcrumbValues={breadcrumbValues}
    >
      <div className={"flex flex-col gap-5"}>
        <div className={"flex flex-row gap-5"}>
          <div className="w-3/5 max-h-[50%] rounded-[8px] px-5 py-4 border border-neutrals70 shadow-desktopCard bg-white">
            <div className={"flex justify-between"}>
              <div className={"flex gap-2.5"}>
                <div
                  className={"hover:cursor-pointer"}
                  onClick={() => rt.back()}
                >
                  <ArrowLeftIconSvg />
                </div>
                <p
                  className={
                    "text-[#4D4D4D] font-inter font-bold text-[16px]/6"
                  }
                >
                  {dataDetail?.service_agreement?.service_name}
                </p>
                <div
                  className={
                    "bg-[#00589F1A] px-3 h-6 flex items-center rounded-[5px]"
                  }
                >
                  <p
                    className={
                      "text-[#00589F] text-xs/5 font-inter font-medium"
                    }
                  >
                    {dataStatus?.name}
                  </p>
                </div>
              </div>
              <div
                onClick={handleEditClientRequest}
                className={
                  "hover:cursor-pointer w-7 h-7 flex justify-center items-center rounded-[4px] bg-[#F3F3F3]"
                }
              >
                <EditCatalogueIconSvg size={20} color={"#4D4D4D"} />
              </div>
            </div>
            <div
              className={
                "p-4 mt-4 bg-[#FAFAFA] rounded-[6px] flex flex-col gap-5"
              }
            >
              <DetailAgreement
                label={"Request ID"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.client_request_code}
                  </p>
                }
              />
              <DetailAgreement
                label={"Client Name"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.companyclientrequest?.name}
                  </p>
                }
              />
              <DetailAgreement
                label={"Service Name"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.service_agreement?.service_name}
                  </p>
                }
              />
              <DetailAgreement
                label={"Catalogue Name"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.service_catalogue?.catalogue_name}
                  </p>
                }
              />
              <DetailAgreement
                label={"Quantity"}
                description={
                  <div className="px-2.5 py-0.5 rounded-[100px] bg-[#00589F1A] w-fit">
                    <p className="text-sm/6 font-inter font-bold text-[#00589F]">
                      {dataDetail?.quantity_fulfilled ?? "-"}/
                      {dataDetail?.quantity ?? "-"}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Priority"}
                description={
                  <div
                    className={
                      "bg-[#F5851E1A] px-3 h-6 rounded-[5px] flex items-center w-max"
                    }
                  >
                    <p
                      className={
                        "text-xs/5 font-inter font-medium text-[#BF4A40]"
                      }
                    >
                      {dataDetail?.clientrequestpriority?.name}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Client PIC Name"}
                description={
                  <div className={"flex flex-row gap-2.5 items-center "}>
                    <OneUserIconSvg size={18} />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.pic_name}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Client PIC Contact"}
                description={
                  <div className={"flex flex-row gap-2.5"}>
                    <PhoneCallIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.phone_number}
                    </p>
                    <MailOutlined style={{ fontSize: 18, color: "#4D4D4D" }} />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.email ?? "-"}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Internal PIC Name"}
                description={
                  <div className={"flex flex-row gap-2.5 items-center "}>
                    <OneUserIconSvg size={18} />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.internal_p_i_c?.name}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Request Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {moment(dataDetail?.request_date).format("DD MMMM YYYY")}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Deadline Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {moment(dataDetail?.deadline_date).format("DD MMMM YYYY")}
                    </p>
                  </div>
                }
              />

              <DetailAgreement
                label={"Notes"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.requirement_details}
                  </p>
                }
              />
              <DetailAgreement
                label={"Document"}
                description={
                  <>
                    {dataDetail?.clientrequestfile?.length > 0 ? (
                      <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto">
                        {dataDetail.clientrequestfile.map((file) => {
                          const filename = file.link.split("/").pop();

                          const maxLength = 18;
                          const shortName =
                            filename.length > maxLength
                              ? filename.slice(0, 15) + "..."
                              : filename;

                          return (
                            <a
                              key={file.id}
                              href={generateStaticAssetUrl(file.link)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={filename} // full name on hover
                              className="px-2 py-1 bg-gray-100 border rounded-md text-blue-600 hover:underline max-w-[180px] truncate"
                            >
                              {shortName}
                            </a>
                          );
                        })}
                      </div>
                    ) : (
                      <span>-</span>
                    )}
                  </>
                }
              />
              <DetailAgreement
                label={"Charge Code"}
                description={
                  <div className="flex gap-2 flex-wrap">
                    {dataDetail?.chargecodesclientrequest?.length > 0 ? (
                      dataDetail.chargecodesclientrequest.map((code) => (
                        <div
                          key={code.id}
                          style={{
                            backgroundColor: `${code.color}1A`, // bg dynamic
                            color: code.color, // text dynamic
                          }}
                          className="rounded-[48px] py-1.5 px-3 w-max font-inter font-medium text-xs/5"
                        >
                          {code.name}
                        </div>
                      ))
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </div>
                }
              />
            </div>
          </div>
          <div className={"w-2/5 flex flex-col gap-5"}>
            <div class="h-1/2 p-4 border border-neutrals70 shadow-desktopCard bg-white rounded-[8px]">
              <div className={"flex justify-between"}>
                <p className={"font-inter font-bold text-sm/6 text-mono30"}>
                  Notes
                </p>
                <div
                  onClick={() => setShowModalNotes(true)}
                  className={"hover:cursor-pointer"}
                >
                  <PlusNoteIconSvg size={16} color={"#35763B"} />
                </div>
              </div>

              {dataProjectNotes.length == 0 ? (
                <div className={"h-full flex justify-center items-center"}>
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                </div>
              ) : (
                <Table
                  rowKey={(record) => record.id}
                  showHeader={false}
                  dataSource={dataProjectNotes}
                  loading={loadingProjectNotes}
                  pagination={{
                    current: pageProjectNotes,
                    pageSize: 3,
                    total: dataRawProjectNotes?.total,
                  }}
                  onChange={(pagination) => {
                    setPageProjectNotes(pagination.current);
                  }}
                  onRow={(record, rowIndex) => {
                    // return {
                    //   onClick: () => {
                    //     setDataCurrentNote(record);
                    //     setModalDetailNote(true);
                    //   },
                    // };
                  }}
                  columns={[
                    {
                      title: "Notes",
                      dataIndex: "id",
                      key: "id",

                      render: (_, note) => {
                        return (
                          <div
                            key={note?.id}
                            className="cursor-pointer grid grid-cols-1 mb-2"
                          >
                            <div className="flex justify-between items-center">
                              <div className="flex items-center space-x-2 w-2/3">
                                <OneUserIconSvg size={12} color={"#35763B"} />
                                <strong className="truncate block">
                                  {note?.clientrequestnoteuser?.name}
                                </strong>
                              </div>

                              <p className="text-xs/5 truncate max-w-[130px] text-right font-inter font-medium text-[#CCCCCC]">
                                {momentFormatDate(
                                  note?.created_at,
                                  "-",
                                  "D MMM YYYY, HH:mm",
                                  true
                                )}
                              </p>
                            </div>

                            <p>
                              {note?.notes?.length > 280
                                ? note?.notes.slice(0, 280) + "..."
                                : note?.notes ?? "-"}
                            </p>
                          </div>
                        );
                      },
                    },
                  ]}
                />
              )}
            </div>

            <div class="h-1/2 p-4 border overflow-y-scroll scroll-smooth hide-scrollbar border-neutrals70 shadow-desktopCard bg-white rounded-[8px]">
              <p className={"font-inter font-bold text-sm/6 text-mono30"}>
                Activity
              </p>
              <div className={"mt-4 flex flex-col gap-4"}>
                {dataLogs.length == 0 ? (
                  <div className={"h-full flex justify-center items-center"}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
                  </div>
                ) : (
                  <Table
                    rowKey={(record) => record.id}
                    showHeader={false}
                    dataSource={dataLogs}
                    loading={loadingProjectNotes}
                    pagination={{
                      current: pageLog,
                      pageSize: 3,
                      total: dataRawLogs?.total,
                    }}
                    onChange={(pagination) => {
                      setPageLog(pagination.current);
                    }}
                    onRow={(record, rowIndex) => {
                      // return {
                      //   onClick: () => {
                      //     setDataCurrentNote(record);
                      //     setModalDetailNote(true);
                      //   },
                      // };
                    }}
                    columns={[
                      {
                        title: "Logs",
                        dataIndex: "id",
                        key: "id",

                        render: (_, activity) => {
                          return (
                            <div key={activity.id}>
                              {activity.log_type == "create" && (
                                <p
                                  className={
                                    "text-mono30 text-sm/6 font-inter font-regular"
                                  }
                                >
                                  Has Create Client Request{" "}
                                  <span className="font-bold">
                                    {dataDetail?.client_request_code}
                                  </span>{" "}
                                </p>
                              )}
                              {activity.log_type == "update" &&
                                activity.type == "STATUS_CHANGED" && (
                                  <p
                                    className={
                                      "text-mono30 text-sm/6 font-inter font-regular"
                                    }
                                  >
                                    Change status from{" "}
                                    <span className="font-bold">
                                      {activity?.previous_value}
                                    </span>{" "}
                                    became{" "}
                                    <span className="font-bold">
                                      {activity?.current_value}
                                    </span>
                                  </p>
                                )}
                              {activity.log_type == "update" &&
                                activity.type == "GENERAL_UPDATE" && (
                                  <p
                                    className={
                                      "text-mono30 text-sm/6 font-inter font-regular"
                                    }
                                  >
                                    Has Edit Client Request{" "}
                                    <span className="font-bold">
                                      {dataDetail?.client_request_code}
                                    </span>{" "}
                                  </p>
                                )}
                              <div className="flex justify-between">
                                <div className={"flex flex-row gap-2"}>
                                  <div
                                    className={
                                      "w-6 h-6 rounded-[30px] flex justify-center items-center bg-[#FAFAFA]"
                                    }
                                  >
                                    <OneUserIconSvg
                                      size={12}
                                      color={"#35763B"}
                                    />
                                  </div>
                                  <p className="text-xs/5 font-inter font-medium text-primary100">
                                    {activity.causer?.name}
                                  </p>
                                </div>
                                <p className="text-xs/5 font-inter font-medium text-[#CCCCCC]">
                                  {moment(activity.updated_at).format(
                                    "DD MMMM YYYY"
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        },
                      },
                    ]}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <div className={"flex flex-row gap-5"}>
          <div className="w-3/5 rounded-[8px] px-5 py-4 border border-neutrals70 shadow-desktopCard bg-white">
            <div className={"flex flex-col gap-4"}>
              <p className={"text-mono30 text-[16px]/6 font-inter font-bold"}>
                Update Request
              </p>
              <Form layout="vertical" form={instanceForm} className="">
                <div className={"flex gap-4"}>
                  <div className={"w-1/2"}>
                    <Form.Item
                      label="Priority"
                      name={"priority"}
                      rules={[
                        {
                          required: true,
                          message: "Priority must be selected",
                        },
                      ]}
                      className="w-1/2"
                    >
                      <Select
                        // defaultValue="High"
                        className="priority-select "
                        // style={{ width: "auto" }}
                        options={[
                          { value: 1, label: "Urgent" },
                          { value: 2, label: "High" },
                          { value: 3, label: "Medium" },
                          { value: 4, label: "Low" },
                        ]}
                        suffixIcon={
                          <svg
                            width="16"
                            height="16"
                            fill="none"
                            stroke="black"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M4 6l4 4 4-4" />
                          </svg>
                        }
                      />
                    </Form.Item>
                  </div>
                  <div className={"w-1/2"}>
                    <Form.Item
                      label="Status"
                      name={"status"}
                      rules={[
                        {
                          required: true,
                          message: "Status must be selected",
                        },
                      ]}
                      className="w-1/2"
                    >
                      <Select
                        // defaultValue="Status"
                        placeholder="Select status"
                        options={getAllowedStatusOptions(dataStatus?.name)}
                      />
                    </Form.Item>
                  </div>
                </div>
                <div className={"flex gap-4"}>
                  <div className={"w-1/2 flex-gap-2"}>
                    <Form.Item
                      label="Fulfilled"
                      name={"fulfilled"}
                      rules={[
                        {
                          required: true,
                          message: "Fulfilled must be filled",
                        },
                      ]}
                      className="flex flex-row"
                    >
                      <div className={"flex gap-4"}>
                        {/* <InputNumber placeholder="0" className="w-max" /> */}
                        <InputNumber
                          max={dataDetail?.quantity}
                          value={quantityFulfilled}
                          onChange={(value) => handleQuantityFulfilled(value)}
                          placeholder="0"
                          min={0}
                          className="text-center rounded-md border border-[#D1D1D1]"
                        />
                        <p className={""}>Of</p>
                        <div
                          className={
                            "px-3 h-8 flex items-center bg-[#00589F] rounded-[4px]"
                          }
                        >
                          <p
                            className={
                              "text-sm/6 font-inter font-bold text-white"
                            }
                          >
                            {dataDetail?.quantity}
                          </p>
                        </div>
                      </div>
                    </Form.Item>
                  </div>
                  <div className={"w-1/2"}>
                    <Form.Item
                      label="Notes"
                      name={"requirement_details"}
                      rules={[
                        {
                          required: true,
                          message: "Notes must be filled",
                        },
                      ]}
                      className="w-full"
                    >
                      <Input.TextArea rows={5} placeholder="Input Notes" />
                    </Form.Item>
                  </div>
                </div>
                <div className={"flex justify-end"}>
                  <div className={"flex gap-4"}>
                    <div
                      onClick={() => rt.push("/company/clientrequest")}
                      className={
                        "bg-white rounded-[5px] border border-[#808080] hover:cursor-pointer px-4 py-2"
                      }
                    >
                      <p
                        className={
                          "text-[#808080] text-sm/4 font-roboto font-medium"
                        }
                      >
                        Cancel
                      </p>
                    </div>
                    <Button
                      type={"primary"}
                      loading={loadingCreate}
                      onClick={() => handleUpdateClientRequest()}
                      className="btn btn-sm text-white font-semibold px-4 py-2 border 
                        bg-primary100 hover:bg-primary75 border-primary100 
                        hover:border-primary75 focus:bg-primary100 focus:border-primary100 
                        flex-nowrap w-full md:w-fit"
                      icon={<CheckIconSvg size={16} color={`white`} />}
                    >
                      Save Changes
                    </Button>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        </div>
        <ModalEditClientRequest
          recordActive={recordActive}
          handleCancel={handleCancel}
          visible={showModalClientRequest}
          initProps={initProps}
        />
        <ModalAddNoteClientRequest
          initProps={initProps}
          visible={showModalNotes}
          client_request_id={clientRequestId}
          handleCancel={handleCancelNote}
          getNotes={handleGetNotes}
          // setPageProjectNotes={setPageProjectNotes}
        />
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const clientRequestId = params.clientRequestId;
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
      sidemenu: "clientrequest",
      clientRequestId,
    },
  };
}

export default ClientRequestDetail;
