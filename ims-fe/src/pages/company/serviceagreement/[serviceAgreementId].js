import {
  LoadingOutlined,
  MailOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import { Button, Empty, Input, Modal, Select, Table, notification } from "antd";
import moment from "moment";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useRouter } from "next/router";
import QueryString from "qs";
import { useEffect, useMemo, useState } from "react";

// import enUS from 'antd/es/calendar/locale/en_US';
import { useAccessControl } from "contexts/access-control";

import {
  SERVICE_AGREEMENT_DETAIL,
  SERVICE_AGREEMENT_UPDATE,
  SERVICE_CATALOGUE_ADD,
  SERVICE_CATALOGUE_DELETE,
  SERVICE_CATALOGUE_GET,
  SERVICE_CATALOGUE_UPDATE,
  SERVICE_STATUS_GET,
} from "lib/features";

import {
  ArchiveWarningIconSvg,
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
import ModalAddCatalogue from "../../../components/modal/company/modalAddCatalogue";
import ModalAddNote from "../../../components/modal/company/modalAddNote";
import ModalChangeStatusServiceAgreement from "../../../components/modal/company/modalChangeStatusServiceAgreement";
import ModalDetailCatalogue from "../../../components/modal/company/modalDetailCatalogue";
import CatalogueActionMenu from "../../../components/screen/company/CatalogueActionMenu";
import DetailAgreement from "../../../components/screen/company/serviceagreement/DetailAgreement";
import { generateStaticAssetUrl, momentFormatDate } from "../../../lib/helper";
import httpcookie from "cookie";

const ServiceAgreementDetail = ({
  initProps,
  dataProfile,
  sidemenu,
  serviceAgreementId,
}) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const tok = initProps;
  const isAllowedToGetServiceStatus = hasPermission(SERVICE_STATUS_GET);
  const isAllowedToGetServiceCatalogue = hasPermission(SERVICE_CATALOGUE_GET);
  const isAllowedToUpdateServiceAgreement = hasPermission(
    SERVICE_AGREEMENT_UPDATE
  );
  const isAllowedToGetServiceAgreementDetail = hasPermission(
    SERVICE_AGREEMENT_DETAIL
  );
  const isAllowedToAddServiceCatalogue = hasPermission(SERVICE_CATALOGUE_ADD);
  const isAllowedToUpdateServiceCatalogue = hasPermission(
    SERVICE_CATALOGUE_UPDATE
  );
  const isAllowedToArchiveServiceCatalogue = hasPermission(
    SERVICE_CATALOGUE_DELETE
  );

  const rt = useRouter();
  const pathArr = rt.pathname.split("/").slice(1);
  const [showModalArchive, setShowModalArchive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState(null);
  const [dataServiceStatus, setDataServiceStatus] = useState([]);
  const [dataDetail, setDataDetail] = useState(null);
  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
    service_agreement_id: withDefault(NumberParam, serviceAgreementId),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
  });
  const [dataProjectNotes, setDataProjectNotes] = useState([]);
  const [loadingProjectNotes, setLoadingProjectNotes] = useState(false);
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

  const [dataStatusHistory, setDataStatusHistory] = useState([]);
  const [loadingStatusHistory, setLoadingStatusHistory] = useState(false);
  const [dataRawStatusHistory, setDataRawStatusHistory] = useState({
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
  const [currentStatus, setCurrentStatus] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [pageStatusHistory, setPageStatusHistory] = useState(1);
  const [dataStatus, setDataStatus] = useState(null);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [modalChangeStatus, setModalChangeStatus] = useState(false);
  const [rowstate, setrowstate] = useState(0);
  const [dataRawWorkDay, setDataRawWorkDay] = useState({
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
  const [statusChanged, setStatusChanged] = useState(false);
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
      title: "Catalogue Name",
      key: "catalogue_name",
      dataIndex: "catalogue_name",
      sorter: true,
      render: (text, record, index) => {
        return {
          children: (
            <div className={"flex flex-col"}>
              <p className={"text-sm/6 font-inter font-normal text-mono30"}>
                {record.catalogue_name}
              </p>
              <p className={"text-xs/6 font-inter font-medium text-mono50"}>
                {generateCode(
                  record.catalogue_name,
                  dataRawWorkDay?.from + index
                )}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Description",
      key: "catalogue_description",
      // width: 200,
      sorter: true,
      dataIndex: "catalogue_description",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-sm/6 font-inter font-normal text-mono30"}>
              {record.catalogue_description}
            </p>
          ),
        };
      },
    },
    {
      title: "Pricing Scheme",
      key: "pricing_scheme",
      sorter: true,
      dataIndex: "pricing_scheme",
      render: (text, record, index) => {
        return {
          children: (
            <div
              className={
                "w-fit rounded-[100px] bg-[#8000801A] px-2.5 py-0.5 flex justify-center items-center"
              }
            >
              <p className={"text-[#800080] text-xs/5 font-inter font-medium"}>
                {record?.cataloguepricingscheme?.name}
              </p>
            </div>
          ),
        };
      },
    },
    {
      title: "Price",
      key: "price",
      sorter: true,
      dataIndex: "price",
      render: (text, record, index) => {
        return {
          children: (
            <p className={"text-mono30 text-xs/5 font-inter font-bold"}>
              Rp. {record.price}
              <span className={"text-[#CCCCCC] font-normal"}>
                /
                {record?.cataloguepricingscheme?.name == "Mandays"
                  ? "day"
                  : record?.cataloguepricingscheme?.name == "Hourly"
                  ? "hour"
                  : record?.cataloguepricingscheme?.name == "Monthly"
                  ? "month"
                  : "-"}
              </span>
            </p>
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
            <CatalogueActionMenu
              handleArchive={handleArchive}
              setRecordActive={setRecordActive}
              isAllowUpdate={isAllowedToUpdateServiceCatalogue}
              isAllowArchive={isAllowedToArchiveServiceCatalogue}
              setShowModalCatalogue={setShowModalCatalogue}
              record={record}
            />
          ),
        };
      },
    },
  ];
  const [datatable, setdatatable] = useState([]);

  const [showModalCatalogue, setShowModalCatalogue] = useState(false);
  const [showDetailCatalogue, setShowDetailCatalogue] = useState(false);
  const [showModalNotes, setShowModalNotes] = useState(false);
  const [searchingFilterCatalogue, setSearchingFilterCatalogue] = useState("");
  const [recordActive, setRecordActive] = useState(null);
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 1);
  pathTitleArr.splice(1, 1, "Detail Company");
  const breadcrumbValues = useMemo(() => {
    const pageBreadcrumbValue = [
      { name: "Service Agreement", hrefValue: "/company/serviceagreement" },
    ];

    // if (companyName) {
    //   pageBreadcrumbValue.push({ name: companyName });
    // }

    return pageBreadcrumbValue;
  }, [companyName]);

  useEffect(() => {
    fetchDataDetail();
    getServiceStatus();
  }, []);

  useEffect(() => {
    getNotesAgreement(pageProjectNotes);
  }, [pageProjectNotes]);

  useEffect(() => {
    getStatusHistory(pageStatusHistory);
  }, [pageStatusHistory]);

  function generateCode(title, id) {
    const prefix = title
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase(); // "Software Engineer" -> "SE"

    const number = String(id).padStart(3, "0"); // 001, 002, 003

    return prefix + number; // SE002
  }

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

  const getNotesAgreement = (pages) => {
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getNotesByAgreement?page=${pages}&rows=2&service_agreement_id=${serviceAgreementId}`,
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

  const getStatusHistory = (pages) => {
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getServiceAgreementStatusHistory?page=${pages}&rows=2&id=${serviceAgreementId}`,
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
          setDataRawStatusHistory(res2.data);
          setDataStatusHistory(res2.data.data);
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

  useEffect(() => {
    const timer = setTimeout(() => fetchDataServiceCatalogue(), 500);

    return () => clearTimeout(timer);
  }, [
    queryParams.page,
    searchingFilterCatalogue,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
    queryParams.service_agreement_id,
  ]);

  const fetchDataServiceCatalogue = async () => {
    // console.log('fetch data')
    if (!isAllowedToGetServiceCatalogue) {
      permissionWarningNotification("Get", "Service Catalogue");
      // setloaddatatable(false);
      return;
    }
    const payload = QueryString.stringify(queryParams, {
      addQueryPrefix: true,
    });
    // if (!isAllowedToGetChargeCodeCompany) {
    //   permissionWarningNotification(
    //     "Mendapatkan",
    //     "Daftar Company Charge C0de"
    //   );
    //   // setloaddatatable(false);
    //   return;
    // }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getServiceCatalogueByAgreement${payload}&keyword=${searchingFilterCatalogue}`,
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
          setdatatable([...res2.data.data]);
          setDataRawWorkDay({ ...res2.data });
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
    if (!isAllowedToGetServiceAgreementDetail) {
      permissionWarningNotification("Get", "Service Agreement Detail");
      // setloaddatatable(false);
      return;
    }
    try {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getServiceAgreementDetail?id=${serviceAgreementId}`,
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
          if (res2.data.latest_status) {
            setDataStatus({
              id: res2.data.latest_status.id,
              name: res2.data.latest_status.servicestatus.name,
            });
          }
        });
    } catch (err) {
      // setError(err.message || "Something went wrong");
    } finally {
      // setLoading(false);
    }
  };

  const handleArchive = () => {
    setShowModalArchive(true);
  };

  const handleCancel = () => {
    setShowModalCatalogue(false);
  };

  const handleCancelNote = () => {
    setShowModalNotes(false);
  };

  const handleCancelDetail = () => {
    setShowDetailCatalogue(false);
  };

  const handleCancelArchive = () => {
    setShowModalArchive(false);
  };

  const handleRecordActive = (record) => {
    setRecordActive(record);
  };

  const handleAddCatalogue = () => {
    setRecordActive(null);
    setShowModalCatalogue(true);
  };
  const handleShowModalCatalogue = () => {
    setShowModalCatalogue(true);
  };

  const handleOkArchive = () => {
    // console.log('dsfsdfsdf')
    setLoadingDelete(true);
    const payload = {
      id: Number(recordActive?.id),
    };
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/archiveServiceCatalogue`, {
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
          fetchDataServiceCatalogue();
          setShowModalArchive(false);
          // setRecordActive(null)
          notification.success({
            message: `Archive ${recordActive?.catalogue_name} Success.`,
            duration: 3,
          });
        } else {
          notification.error({
            message: `Archive ${recordActive?.catalogue_name} Failed.. ${response2.message}`,
            duration: 3,
          });
        }
        setLoadingDelete(false);
      })
      .catch((err) => {
        notification.error({
          message: `Archive ${recordActive?.catalogue_name} Failed. ${err.response}`,
          duration: 3,
        });
        setLoadingDelete(false);
      });
  };

  const handleGetNotes = () => {
    getNotesAgreement(1);
  };

  const handleEditServiceAgreement = () => {
    rt.push(`/company/serviceagreement/update/${serviceAgreementId}`);
  };

  return (
    <Layout
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathTitleArr}
      st={st}
      idpage={serviceAgreementId}
      fixedBreadcrumbValues={breadcrumbValues}
    >
      <div className={"flex flex-col gap-5"}>
        <div className={"flex flex-row gap-5"}>
          <div className="w-3/5 rounded-[8px] px-5 py-4 border border-neutrals70 shadow-desktopCard bg-white">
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
                  {dataDetail?.companyclient?.name}
                </p>
              </div>

              {isAllowedToUpdateServiceAgreement && (
                <div
                  onClick={handleEditServiceAgreement}
                  className={
                    "hover:cursor-pointer w-7 h-7 flex justify-center items-center rounded-[4px] bg-[#F3F3F3]"
                  }
                >
                  <EditCatalogueIconSvg size={20} color={"#4D4D4D"} />
                </div>
              )}
            </div>
            <div
              className={
                "p-4 mt-4 bg-[#FAFAFA] rounded-[6px] flex flex-col gap-5"
              }
            >
              <DetailAgreement
                label={"Service Name"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.service_name}
                  </p>
                }
              />
              <DetailAgreement
                label={"Service Type"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.servicetype?.name}
                  </p>
                }
              />
              {/* <DetailAgreement
                label={"Pricing Scheme"}
                description={
                  <div className="px-2.5 py-0.5 rounded-[100px] bg-[#8000801A] w-fit">
                    <p className="text-xs/5 font-inter font-medium text-[#800080]">
                      Mandays
                    </p>
                  </div>
                }
              /> */}
              <DetailAgreement
                label={"Start Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {moment(dataDetail?.start_date).format("DD MMMM YYYY")}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Finish Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {moment(dataDetail?.end_date).format("DD MMMM YYYY")}
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"PKS Status"}
                description={
                  <Select
                    value={
                      dataStatus
                        ? { value: dataStatus.id, label: dataStatus.name }
                        : undefined
                    }
                    style={{
                      width: 116,
                      borderRadius: 8,
                    }}
                    dropdownStyle={{ borderRadius: 8 }}
                    onChange={(value, option) => {
                      // simpan status baru sementara
                      setPendingStatus(option);

                      // munculkan modal
                      setModalChangeStatus(true);
                    }}
                  >
                    {dataServiceStatus?.map((status) => (
                      <Select.Option
                        disabled={
                          dataStatus?.name == "Active"
                            ? status.name === "Draft"
                            : null
                        }
                        key={status.id}
                        value={status.id}
                      >
                        {status.name}
                      </Select.Option>
                    ))}
                  </Select>
                }
              />
              <DetailAgreement
                label={"Description"}
                description={
                  <p
                    className={
                      "text-[#4D4D4D] font-inter font-medium text-xs/5"
                    }
                  >
                    {dataDetail?.service_description}
                  </p>
                }
              />
              <DetailAgreement
                label={"PIC Name"}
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
                label={"PIC Contact"}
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
                label={"PKS File"}
                description={
                  <>
                    {dataDetail?.pksfile.length > 0 ? (
                      dataDetail?.pksfile?.map((file, index) => {
                        const filename = file.link.split("/").pop();
                        return (
                          <span key={file.id}>
                            <a
                              href={generateStaticAssetUrl(file.link)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline"
                            >
                              {filename}
                            </a>
                            {index < dataDetail.pksfile.length - 1 && ", "}
                          </span>
                        );
                      })
                    ) : (
                      <p>-</p>
                    )}
                  </>
                }
              />
              <DetailAgreement
                label={"Charge Code"}
                description={
                  <div className="flex gap-2 flex-wrap">
                    {dataDetail?.chargecodes?.length > 0 ? (
                      dataDetail.chargecodes.map((code) => (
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
              <DetailAgreement
                label={"Cut Off Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.cut_off_date} every month
                    </p>
                  </div>
                }
              />
              <DetailAgreement
                label={"Billable Date"}
                description={
                  <div className="flex gap-2.5">
                    <CalendarStatIconSvg />
                    <p
                      className={
                        "text-[#4D4D4D] font-inter font-medium text-xs/5"
                      }
                    >
                      {dataDetail?.billable_date} every month
                    </p>
                  </div>
                }
              />
            </div>
          </div>
          <div className={"w-2/5 flex flex-col gap-5"}>
            <div class="h-1/2 p-4 border border-neutrals70 shadow-desktopCard bg-white rounded-[8px]">
              <div className={"flex justify-between mb-4"}>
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
                    pageSize: 2,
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
                                  {note?.agreementnoteuser?.name}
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

            <div
              class="h-1/2 p-4 border overflow-y-scroll scroll-smooth
 border-neutrals70 hide-scrollbar shadow-desktopCard bg-white rounded-[8px]"
            >
              <p className={"font-inter font-bold text-sm/6 text-mono30"}>
                Activity
              </p>
              <div className={"mt-4 flex flex-col gap-4"}>
                {dataDetail?.servicestatushistory.length == 1 ? (
                  <div>
                    {dataDetail?.servicestatushistory[0]?.servicestatus?.name ==
                    "Draft" ? (
                      <p
                        className={
                          "text-mono30 text-sm/6 font-inter font-regular"
                        }
                      >
                        Created Service Agreement{" "}
                        <span className="font-bold">
                          {dataDetail?.companyclient?.name}
                        </span>
                      </p>
                    ) : (
                      <p></p>
                    )}
                    <div className="flex justify-between">
                      <div className={"flex flex-row gap-2"}>
                        <div
                          className={
                            "w-6 h-6 rounded-[30px] flex justify-center items-center bg-[#FAFAFA]"
                          }
                        >
                          <OneUserIconSvg size={12} color={"#35763B"} />
                        </div>
                        <p className="text-xs/5 font-inter font-medium text-primary100">
                          {
                            dataDetail?.servicestatushistory[0]?.changed_by
                              ?.name
                          }
                        </p>
                      </div>
                      <p className="text-xs/5 font-inter font-medium text-[#CCCCCC]">
                        {moment(
                          dataDetail?.servicestatushistory[0]?.changed_at
                        ).format("DD MMMM YYYY")}
                      </p>
                    </div>
                  </div>
                ) : (
                  dataDetail?.servicestatushistory.map((activity, index) => (
                    <div key={activity.id}>
                      {index == dataDetail?.servicestatushistory.length - 1 ? (
                        <p
                          className={
                            "text-mono30 text-sm/6 font-inter font-regular"
                          }
                        >
                          Created Service Agreement{" "}
                          <span className="font-bold">
                            {dataDetail?.companyclient?.name}
                          </span>
                        </p>
                      ) : (
                        <p
                          className={
                            "text-mono30 text-sm/6 font-inter font-regular"
                          }
                        >
                          Change status from{" "}
                          <span className="font-bold">
                            {
                              dataDetail?.servicestatushistory[index - 1]
                                ?.servicestatus?.name
                            }
                          </span>{" "}
                          became{" "}
                          <span className="font-bold">
                            {activity?.servicestatus?.name}
                          </span>
                        </p>
                      )}
                      <div className="flex justify-between">
                        <div className={"flex flex-row gap-2"}>
                          <div
                            className={
                              "w-6 h-6 rounded-[30px] flex justify-center items-center bg-[#FAFAFA]"
                            }
                          >
                            <OneUserIconSvg size={12} color={"#35763B"} />
                          </div>
                          <p className="text-xs/5 font-inter font-medium text-primary100">
                            {activity.changed_by?.name}
                          </p>
                        </div>
                        <p className="text-xs/5 font-inter font-medium text-[#CCCCCC]">
                          {moment(activity.changed_at).format("DD MMMM YYYY")}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-3 flex flex-col rounded-[10px] border border-neutrals70 shadow-desktopCard bg-white">
          <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between px-4 pt-4 pb-3 border-b">
            <h4 className="text-[14px] leading-6 text-mono30 font-bold mb-2 md:mb-0">
              Catalogue
            </h4>
            <Button
              disabled={!isAllowedToAddServiceCatalogue}
              type={"primary"}
              onClick={() => handleAddCatalogue()}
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
              Add Catalogue
            </Button>
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:justify-between w-full px-4 md:items-center mb-4 border-b py-3">
            <div className="w-full md:w-full">
              <Input
                //   defaultValue={searchingFilterWorkingDays}
                style={{ width: `100%` }}
                placeholder="Search "
                allowClear
                onChange={(e) => {
                  setSearchingFilterCatalogue(e.target.value);
                  setQueryParams({ page: 1 });
                }}
              />
            </div>
          </div>
          <div className={"px-4"}>
            <Table
              dataSource={datatable}
              columns={columnWorkDay}
              rowKey={(record) => record.id}
              loading={loading}
              scroll={{ x: 200 }}
              pagination={{
                current: queryParams.page,
                pageSize: queryParams.rows,
                total: 10,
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
                  onMouseOver: () => {
                    setrowstate(record.id);
                  },
                  onClick: () => {
                    handleRecordActive(record);
                    setShowDetailCatalogue(true);
                  },
                };
              }}
              rowClassName={(record, idx) => {
                return `${record.id === rowstate && `cursor-pointer`}
                        }`;
              }}
            />
          </div>
        </div>
        <ModalAddCatalogue
          recordActive={recordActive}
          handleRefresh={fetchDataServiceCatalogue}
          handleCancel={handleCancel}
          visible={showModalCatalogue}
          service_agreement_id={serviceAgreementId}
          initProps={initProps}
        />
        <ModalAddNote
          initProps={initProps}
          visible={showModalNotes}
          service_agreement_id={serviceAgreementId}
          handleCancel={handleCancelNote}
          getNotes={handleGetNotes}
          // setPageProjectNotes={setPageProjectNotes}
        />
        <ModalDetailCatalogue
          handleShowModalCatalogue={handleShowModalCatalogue}
          record={recordActive}
          visible={showDetailCatalogue}
          handleCancel={handleCancelDetail}
        />
        <ModalChangeStatusServiceAgreement
          initProps={initProps}
          idServiceAgreement={dataDetail?.id}
          visible={modalChangeStatus}
          dataStatus={dataStatus}
          setDataStatus={setDataStatus}
          service_name={dataDetail?.service_name}
          dataPending={pendingStatus}
          handleCancel={() => setModalChangeStatus(false)}
        />
        <Modal
          title={
            <div className="flex items-center space-x-2">
              <ArchiveWarningIconSvg color={"#00589F"} />
              <p
                className={"text-sm/6 font-semibold font-inter text-[#4D4D4D]"}
              >
                Archive Catalogue?
              </p>
            </div>
          }
          open={showModalArchive}
          onCancel={handleCancelArchive}
          footer={
            <div className="flex justify-end gap-3">
              <div
                onClick={handleCancelArchive}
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
                onClick={handleOkArchive}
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
            Are you sure you want to archive this catalogue ?{" "}
            <span className={"font-bold"}>{recordActive?.catalogue_name}</span>
          </p>
        </Modal>
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const serviceAgreementId = params.serviceAgreementId;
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
      sidemenu: "serviceagreement",
      serviceAgreementId,
    },
  };
}

export default ServiceAgreementDetail;
