import { PDFDownloadLink } from "@react-pdf/renderer";
import { Input, Select, Spin, Switch, Table, Tabs, notification } from "antd";
import moment from "moment";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useRouter } from "next/router";
import QueryString from "qs";
import React from "react";
import { useEffect, useState } from "react";

import { AccessControl } from "components/features/AccessControl";
import ResumePDFTemplate from "components/screen/resume/ResumePDFTemplate";

import { useAccessControl } from "contexts/access-control";

import {
  CAREERS_V2_APPLY_STATUSES,
  CAREERS_V2_GET,
  CAREER_UPDATE,
  CAREER_V2_APPLY_EXPORT,
  CAREER_V2_APPLY_UPDATE,
  CAREER_V2_GET,
  CAREER_V2_UPDATE,
  RECRUITMENT_ROLE_TYPES_LIST_GET,
  RESUME_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import ButtonSys from "../../../components/button";
import DrawerDetailPelamar from "../../../components/drawer/career/DrawerDetailPelamar";
import DrawerInformationEdit from "../../../components/drawer/career/DrawerInformationEdit";
import DrawerQuestionEdit from "../../../components/drawer/career/DrawerQuestionEdit";
import {
  DownIconSvg,
  DownloadIcon2Svg,
  EditSquareIconSvg,
  EyeIconSvg,
  UpIconSvg,
  UserPlusIconSvg,
} from "../../../components/icon";
import Layout from "../../../components/layout-dashboard-management";
import st from "../../../components/layout-dashboard-management.module.css";
import ModalCore from "../../../components/modal/modalCore";
import { ModalEkspor, ModalUbah } from "../../../components/modal/modalCustom";
import CareerApplicant from "../../../components/screen/career/applicant";
import CareerDetail from "../../../components/screen/career/detail";
import CareerQuestion from "../../../components/screen/career/question";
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
const { TabPane } = Tabs;

const CareerDetailIndex = ({ initProps, dataProfile, sidemenu, careerId }) => {
  /**
   * Dependencies
   */

  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  //INIT
  const rt = useRouter();
  // Breadcrumb url
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 2);
  pathTitleArr.splice(1, 2, "Career Management", "Detail Lowongan Kerja");

  const [refresh, setRefresh] = useState(-1);
  const isAllowedToGetStatusApply = hasPermission(CAREERS_V2_APPLY_STATUSES);
  const isAllowedToGetCareer = hasPermission(CAREERS_V2_GET);
  const isAllowedToGetDetailCareer = hasPermission(CAREERS_V2_GET);
  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
    career_id: withDefault(NumberParam, careerId),
    has_career: withDefault(NumberParam, 1),
    keyword: withDefault(StringParam, undefined),
    career_apply_status_id: withDefault(NumberParam, undefined),
  });
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [disableUpdate, setDisableUpdate] = useState(false);
  const [loadingUpdateNew, setLoadingUpdateNew] = useState(false);
  const [disableUpdateNew, setDisableUpdateNew] = useState(false);
  const [loadingEkspor, setLoadingEkspor] = useState(false);
  const [disableEkspor, setDisableEkspor] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(undefined);
  const [selectedName, setSelectedName] = useState(undefined);
  const [showCollapsible, setShowCollapsible] = useState(true);
  const canDownloadResume = hasPermission(RESUME_GET);
  const [loadingCareers, setLoadingCareers] = useState(true);
  const [dataStatusApply, setDataStatusApply] = useState([]);
  const [dataCareers, setDataCareers] = useState([]);
  const [tabActiveKey, setTabActiveKey] = useState("1");
  const currencyI18n = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  });
  const [isOnClient, setIsOnClient] = useState(false);
  const [detailCareer, setDetailCareer] = useState(null);
  const [dataRawRCareers, setDataRawCareers] = useState({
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
  const [drawedit, setdrawedit] = useState(false);
  const [loadingedit, setloadingedit] = useState(false);
  const [dataedit, setdataedit] = useState({
    id: 0,
    name: "",
    description: "",
    question: [],
  });

  const [draweditinformation, setdraweditinformation] = useState(false);
  const [loadingeditinformation, setloadingeditinformation] = useState(false);
  const [loadingeditinformationdraft, setloadingeditinformationdraft] =
    useState(false);
  const [dataeditinformation, setdataeditinformation] = useState({
    id: 0,
    name: "",
    description: "",
    qualification: "",
    overview: "",
    salary_min: 0,
    salary_max: 0,
    career_role_type_id: null,
    career_experience_id: null,
    recruitment_role_id: null,
    is_posted: 0,
    platforms: null,
    platform_value: null,
  });
  // 2.3. Download Resume
  const [candidateId, setCandidateId] = useState(null);
  const [resumeLink, setResumeLink] = useState(null);
  const [dataResume, setDataResume] = useState();
  const [loadingResumeData, setLoadingResumeData] = useState(false);
  const [openDownloadModal, setOpenDownloadModal] = useState(false);
  const [showLogoStatus, setShowLogoStatus] = useState(true);
  const [drawDetailPelamar, setDrawDetailPelamar] = useState(false);
  const [dataTerpilih, setDataTerpilih] = useState(null);
  const canUpdateStatuses = hasPermission(CAREER_V2_APPLY_UPDATE);
  const canExportCandidate = hasPermission(CAREER_V2_APPLY_EXPORT);
  const isAllowedToGetRoleTypeList = hasPermission(
    RECRUITMENT_ROLE_TYPES_LIST_GET
  );
  const [dataUpdateStatus, setDataUpdateStatus] = useState({
    id: null,
    recruitment_status_id: null,
    name: "",
    prev_recruitment_status_name: "",
    recruitment_status_name: "",
  });
  const [dataExportStatus, setDataExportStatus] = useState({
    id: null,
    name: "",
  });
  const [modalUpdateStatus, setModalUpdateStatus] = useState(false);
  const [modalUpdateStatusNew, setModalUpdateStatusNew] = useState(false);
  const [modalExportStatus, setModalExportStatus] = useState(false);
  const [countQuestion, setCountQuestion] = useState(0);
  const [dataRoleTypeList, setDataRoleTypeList] = useState([]);
  const [dataRoles, setDataRoles] = useState([]);
  const [dataExperience, setDataExperience] = useState([
    {
      id: 1,
      name: "0 - 1 Tahun",
    },
    {
      id: 2,
      name: "1 - 3 Tahun",
    },
    {
      id: 3,
      name: "3 - 5 Tahun",
    },
    {
      id: 4,
      name: "Lebih dari 5 Tahun",
    },
  ]);

  const onFilterRecruitments = () => {
    setQueryParams({
      career_apply_status_id: selectedStatus,
      keyword: selectedName,
    });
  };

  const downloadNoData = () => {
    notification.error({
      message: `Pelamar tidak punya file resume`,
      duration: 3,
    });
  };

  // "Semua Kandidat" Table's columns
  const columnRecruitment = [
    {
      title: "No",
      key: "number",
      dataIndex: "num",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: (
            <div className="flex justify-center cursor-pointer">
              {dataRawRCareers?.from + index}
            </div>
          ),
        };
      },
    },
    {
      title: "Tanggal Melamar",
      key: "created_at",
      dataIndex: "created_at",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: (
            <div className={"cursor-pointer"}>
              {moment(text).format("DD MMMM YYYY")}
            </div>
          ),
        };
      },
    },
    {
      title: "Nama Pelamar",
      key: "name",
      dataIndex: "name",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: (
            <div className="xl:w-40 cursor-pointer">
              {record.name ? record.name : ""}
            </div>
          ),
        };
      },
      sorter: isAllowedToGetCareer
        ? (a, b) => a.name?.toLowerCase() > b.name?.toLowerCase()
        : false,
    },
    {
      title: "Kontak Pelamar",
      key: "phone",
      dataIndex: "phone",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: <div className={"cursor-pointer"}>{text}</div>,
        };
      },
    },
    {
      title: "Email Pelamar",
      key: "email",
      dataIndex: "email",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: <div className={"cursor-pointer"}>{text}</div>,
        };
      },
    },
    {
      title: "Status",
      key: "status",
      dataIndex: "status",
      onCell: (record) => {
        return {
          onClick: (event) => {
            event.stopPropagation(); // this will avoid onRow being called
            handleClickDetailPelamar(record);
          },
        };
      },
      render: (text, record, index) => {
        return {
          children: (
            <>
              <select
                value={record.status?.id}
                className="rounded-md py-1 hover:cursor-pointer bg-bgstatuscareer2 px-2 customcareerselectstatus"
                onClick={(e) => e.stopPropagation()}
                onChange={(event) => {
                  setDataUpdateStatus({
                    ...dataUpdateStatus,
                    id: record.id,
                    name: record.name,
                    prev_recruitment_status_name: record.status.name,
                    recruitment_status_name:
                      event.target.selectedOptions[0].text,
                    recruitment_status_id: Number(event.target.value),
                  });
                  setDataTerpilih(null);
                  setModalUpdateStatus(true);
                }}
                style={{
                  backgroundColor:
                    record.status?.id == 1
                      ? "#4D4D4D1A"
                      : record.status?.id == 2
                      ? "#35763B"
                      : "#BF4A40",
                  color: record.status?.id != 1 ? "white" : "#4D4D4D",
                }}
              >
                {dataStatusApply.map((status) => (
                  <option
                    key={status.id}
                    value={status.id}
                    style={{
                      backgroundColor:
                        status.id == 1
                          ? "#4D4D4D1A"
                          : status?.id == 2
                          ? "#35763B"
                          : "#BF4A40",
                      color: status.id != 1 ? "white" : "#4D4D4D",
                    }}
                  >
                    {status?.name}
                  </option>
                ))}
              </select>
            </>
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
            <div className={"flex flex-row gap-2.5"}>
              <div
                onClick={() => handleClickExportPelamar(record, "")}
                className={
                  "p-2 rounded-[5px] bg-bgstatustaskfinish flex justify-center items-center hover:cursor-pointer"
                }
              >
                <UserPlusIconSvg size={20} color={"#35763B"} />
              </div>
              <div
                onClick={() => handleClickDetailPelamar(record)}
                className={
                  "p-2 rounded-[5px] bg-mono100 flex justify-center items-center hover:cursor-pointer"
                }
              >
                <EyeIconSvg size={20} color={"#808080"} />
              </div>
            </div>
          ),
        };
      },
    },
  ];

  useEffect(() => {
    if (!isAllowedToGetRoleTypeList) {
      permissionWarningNotification("Mendapatkan", "Daftar Role");
      // setLoadingRoleTypeList(false);
      return;
    }

    // setLoadingRoleTypeList(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRecruitmentRoles`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataRoles(res2.data.data);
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
      .finally(() => {
        // setLoadingRoleTypeList(false);
      });
  }, [isAllowedToGetRoleTypeList]);

  //get data type role list
  useEffect(() => {
    if (!isAllowedToGetRoleTypeList) {
      permissionWarningNotification("Mendapatkan", "Daftar Tipe Role");
      // setLoadingRoleTypeList(false);
      return;
    }

    // setLoadingRoleTypeList(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getRecruitmentRoleTypesList`,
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
          setDataRoleTypeList(res2.data);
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
      .finally(() => {
        // setLoadingRoleTypeList(false);
      });
  }, [isAllowedToGetRoleTypeList]);
  useEffect(() => {
    if (dataResume) {
      setIsOnClient(true);
    }
  }, [dataResume]);
  //get data type role list
  useEffect(() => {
    if (!isAllowedToGetStatusApply) {
      permissionWarningNotification("Mendapatkan", "Daftar Status Apply");
      // setLoadingRoleTypeList(false);
      return;
    }

    // setLoadingRoleTypeList(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/getCareerApplyStatuses`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        // if (res2.success) {
        setDataStatusApply(res2);
      })
      .catch((err) => {
        // notification.error({
        //     message: `${err.response}`,
        //     duration: 3,
        // });
      })
      .finally(() => {
        // setLoadingRoleTypeList(false);
      });
  }, [isAllowedToGetStatusApply]);

  //get detail career
  useEffect(() => {
    if (!isAllowedToGetDetailCareer) {
      permissionWarningNotification("Mendapatkan", "Detail Career");
      // setLoadingRoleTypeList(false);
      return;
    }
    // setLoadingRoleTypeList(true);
    getDetailCareer();
  }, [permissionWarningNotification]);

  const getDetailCareer = () => {
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/getCareer?id=${careerId}`,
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
          setDetailCareer(res2.data);
          if (res2.data.question != null) {
            setCountQuestion(res2.data.question.details.length);
          }
        }
      })
      .catch((err) => {
        // notification.error({
        //     message: `${err.response}`,
        //     duration: 3,
        // });
      })
      .finally(() => {
        // setLoadingRoleTypeList(false);
      });
  };

  useEffect(() => {
    if (!isAllowedToGetCareer) {
      permissionWarningNotification("Mendapatkan", "Daftar Lowongan");
      setLoadingCareers(false);
      return;
    }

    const payload = QueryString.stringify(queryParams, {
      addQueryPrefix: true,
    });

    const fetchData = async () => {
      getCareers(payload);
    };

    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [
    isAllowedToGetCareer,
    refresh,
    queryParams.page,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
    queryParams.career_apply_status_id,
    queryParams.keyword,
  ]);

  const getCareers = (params) => {
    setLoadingCareers(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/getCareerApplys${params}`,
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
          setDataRawCareers(res2.data);
          setDataCareers(res2.data.data);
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
      .finally(() => {
        setLoadingCareers(false);
      });
  };

  //download resume data
  useEffect(() => {
    let url_new = "https://cdn.mig.id/";
    if (resumeLink) {
      setLoadingResumeData(true);
      fetch(`${url_new}${resumeLink}`, {
        method: `GET`,
        headers: {
          "Content-Type": "application/pdf",
        },
        headers: {
          Origin: location.origin,
        },
        mode: "cors",
      })
        .then((response) => response.blob())
        .then((response2) => {
          const url = window.URL.createObjectURL(new Blob([response2]));

          const link = document.createElement("a");
          link.href = url;
          link.download = fileName;

          document.body.appendChild(link);

          link.click();

          link.parentNode.removeChild(link);
        })
        .catch((err) => {
          notification.error({
            message: `${err.response}`,
            duration: 3,
          });
          setLoadingResumeData(false);
        });
    }
  }, [resumeLink]);

  //get resume data
  useEffect(() => {
    if (!canDownloadResume) {
      permissionWarningNotification("Mengunduh", "PDF Resume");
      setLoadingResumeData(false);
      return;
    }

    if (candidateId) {
      setLoadingResumeData(true);
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getResume?id=${candidateId}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
          },
        }
      )
        .then((response) => response.json())
        .then((response2) => {
          if (response2.success) {
            setDataResume(response2.data);
            setLoadingResumeData(false);
          } else {
            notification.error({
              message: `${response2.message}`,
              duration: 3,
            });
            setLoadingResumeData(false);
          }
        })
        .catch((err) => {
          notification.error({
            message: `${err.response}`,
            duration: 3,
          });
          setLoadingResumeData(false);
        });
    }
  }, [canDownloadResume, candidateId]);

  const handleClickDetailPelamar = (record) => {
    setDataTerpilih(record);
    setDrawDetailPelamar(true);
  };

  const handleClickExportPelamar = (record, jenis) => {
    setDrawDetailPelamar(false);
    if (jenis != "terpilih") {
      setDataTerpilih(null);
    }
    setDataExportStatus({
      id: record.id,
      name: record.name,
    });
    setModalExportStatus(true);
  };

  const handleUpdateExport = () => {
    const payload = {
      id: dataExportStatus.id,
    };

    if (!canExportCandidate) {
      permissionWarningNotification("Mengekspor", "Data Kandidat");
      setLoadingEkspor(false);
      return;
    }

    setLoadingEkspor(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/exportCareerApply`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((res2) => {
        setRefresh((prev) => prev + 1);
        if (res2.success) {
          setTimeout(() => {
            setDataExportStatus({});
            if (dataTerpilih) {
              setDataTerpilih({
                ...dataTerpilih,
                status: {
                  id: 2,
                  name: "Shortlisted",
                  display_oder: 2,
                },
              });
            }
          }, 1500);
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
        } else {
          notification["error"]({
            message: `Gagal mengekspor data kandidat. ${res2.message}`,
            duration: 3,
          });
        }
        setLoadingEkspor(false);
        setModalExportStatus(false);
      })
      .catch((err) => {
        setLoadingEkspor(false);
        notification["error"]({
          message: `Gagal mengekspor data kandidat. ${err.message}`,
          duration: 3,
        });
      });
  };

  const handleUpdateStatus = () => {
    const payload = {
      id: dataUpdateStatus.id,
      career_id: careerId,
      career_apply_status_id: dataUpdateStatus.recruitment_status_id,
    };

    if (!canUpdateStatuses) {
      permissionWarningNotification("Mengubah", "Status Kandidat");
      setLoadingUpdate(false);
      return;
    }

    setLoadingUpdate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/updateCareerApply`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((res2) => {
        setRefresh((prev) => prev + 1);
        if (res2.success) {
          setTimeout(() => {
            setDataUpdateStatus({});
            if (dataTerpilih) {
              setDataTerpilih({
                ...dataTerpilih,
                status: {
                  id: dataUpdateStatus.recruitment_status_id,
                  name: dataUpdateStatus.recruitment_status_name,
                  display_order: dataUpdateStatus.recruitment_status_id,
                },
              });
            }
          }, 1500);
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
        } else {
          notification["error"]({
            message: `Gagal mengubah status kandidat. ${res2.message}`,
            duration: 3,
          });
        }
        setLoadingUpdate(false);
        setModalUpdateStatus(false);
      })
      .catch((err) => {
        setLoadingUpdate(false);
        notification["error"]({
          message: `Gagal mengubah status kandidat. ${err.message}`,
          duration: 3,
        });
      });
  };

  const handleUpdateStatusNew = () => {
    const payload = {
      id: dataUpdateStatus.id,
      career_id: careerId,
      career_apply_status_id: dataUpdateStatus.recruitment_status_id,
    };

    if (!canUpdateStatuses) {
      permissionWarningNotification("Mengubah", "Status Kandidat");
      setLoadingUpdateNew(false);
      return;
    }

    setLoadingUpdateNew(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/updateCareerApply`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((res2) => {
        setRefresh((prev) => prev + 1);
        if (res2.success) {
          setTimeout(() => {
            setDataUpdateStatus({});
            if (dataTerpilih) {
              setDataTerpilih({
                ...dataTerpilih,
                status: {
                  id: dataUpdateStatus.recruitment_status_id,
                  name: dataUpdateStatus.recruitment_status_name,
                  display_order: dataUpdateStatus.recruitment_status_id,
                },
              });
            }
          }, 1500);
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
        } else {
          notification["error"]({
            message: `Gagal mengubah status kandidat. ${res2.message}`,
            duration: 3,
          });
        }
        setLoadingUpdateNew(false);
        setModalUpdateStatusNew(false);
      })
      .catch((err) => {
        setLoadingUpdateNew(false);
        notification["error"]({
          message: `Gagal mengubah status kandidat. ${err.message}`,
          duration: 3,
        });
      });
  };
  const handleUpdateQuestion = () => {
    setloadingedit(true);
    let dataUpdateQuestion = {
      id: dataedit.id,
      name: dataedit.name,
      description: dataedit.description,
      details: dataedit.question,
    };
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/updateCareerQuestion`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataUpdateQuestion),
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setdataedit({
            id: 0,
            name: "",
            description: "",
            question: [],
          });
          setloadingedit(false);
          setdrawedit(false);
          getDetailCareer();
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message.errorInfo.status_detail,
            duration: 3,
          });
          setloadingedit(false);
          setdrawedit(false);
        }
      });
  };

  const handleEditInformation = () => {
    sendEditData("posted");
  };

  const sendEditData = (type) => {
    if (type == "posted") {
      setloadingeditinformation(true);
    } else {
      setloadingeditinformationdraft(true);
    }
    let dataTemp = {
      id: dataeditinformation.id,
      name: dataeditinformation.name,
      description: dataeditinformation.description,
      qualification: dataeditinformation.qualification,
      overview: dataeditinformation.overview,
      salary_min: dataeditinformation.salary_min,
      salary_max: dataeditinformation.salary_max,
      career_role_type_id: dataeditinformation.career_role_type_id,
      recruitment_role_id: dataeditinformation.recruitment_role_id,
      career_experience_id: dataeditinformation.career_experience_id,
      is_posted: type == "posted" ? 1 : 0,
      platforms: dataeditinformation.platform_value,
      // qualification: "qualification",
      question: dataeditinformation.question,
    };
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/v2/updateCareer`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataTemp),
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setdataeditinformation({
            id: 0,
            name: "",
            description: "",
            qualification: "",
            overview: "",
            salary_min: 0,
            salary_max: 0,
            career_role_type_id: null,
            career_experience_id: null,
            recruitment_role_id: null,
            platform_value: null,
            platforms: null,
          });
          if (type == "posted") {
            setloadingeditinformation(false);
          } else {
            setloadingeditinformationdraft(false);
          }
          setdraweditinformation(false);
          getDetailCareer();
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message.errorInfo.status_detail,
            duration: 3,
          });
          if (type == "posted") {
            setloadingeditinformation(false);
          } else {
            setloadingeditinformationdraft(false);
          }
          setdraweditinformation(false);
        }
      });
  };

  const renderType = (type) => {
    if (type == 1) {
      return "Teks";
    } else if (type == 2) {
      return "Paragraf";
    } else if (type == 3) {
      return "Ceklis";
    } else if (type == 4) {
      return "Numeral";
    } else if (type == 5) {
      return "Dropdown";
    } else if (type == 1) {
      return "Unggah File";
    }
  };

  const exportRejectPelamar = (data, type) => {
    setDrawDetailPelamar(false);
    setDataUpdateStatus({
      ...dataUpdateStatus,
      id: data?.id,
      name: data?.name,
      prev_recruitment_status_name: data?.status.name,
      recruitment_status_name: type == "export" ? "Shortlisted" : "Rejected",
      recruitment_status_id: type == "export" ? 2 : 3,
    });

    setModalUpdateStatus(true);
  };

  return (
    <Layout
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      tok={initProps}
      st={st}
      pathArr={pathArr}
      pathTitleArr={pathTitleArr}
    >
      <div className="flex flex-col" id="mainWrapper">
        <div className="lg:col-span-3 flex flex-col shadow-md rounded-md bg-white p-6 mb-6">
          <div className={"grid grid-cols-1 md:grid-cols-2"}>
            <div className={"flex flex-col md:flex-row"}>
              <p className={"text-lg leading-6 font-bold text-mono30 mr-2.5"}>
                {detailCareer?.name}
              </p>
              <p
                className={
                  "text-sm leading-6 font-bold w-3/4 md:w-auto px-3 text-primary100 bg-backdrop md:mt-0 mt-2"
                }
              >
                Posted on
                <span
                  className={
                    "text-sm rounded-[5px] ml-3 leading-6 font-bold text-mono30"
                  }
                >
                  {detailCareer &&
                    moment(detailCareer.created_at).format("DD MMMM YYYY")}
                </span>
              </p>
            </div>

            {showCollapsible ? (
              <div
                className={"hidden md:flex justify-end cursor-pointer"}
                onClick={() => setShowCollapsible(false)}
              >
                <UpIconSvg size={24} color={"#4D4D4D"} />
              </div>
            ) : (
              <div
                className={"hidden md:flex justify-end cursor-pointer"}
                onClick={() => setShowCollapsible(true)}
              >
                <DownIconSvg size={24} color={"#4D4D4D"} />
              </div>
            )}
          </div>
          <div className={"md:flex md:flex-row md:justify-between mt-7"}>
            <Tabs
              defaultActiveKey="1"
              className={`md:w-3/4`}
              onChange={setTabActiveKey}
            >
              <TabPane tab="Informasi Umum" key="1" />
              <TabPane
                tab={"Pertanyaan Pelamar (" + countQuestion + ")"}
                key="2"
              />
            </Tabs>
            {tabActiveKey == "1" ? (
              <div
                onClick={() => {
                  setdraweditinformation(true);
                  setdataeditinformation({
                    id: detailCareer.id,
                    name: detailCareer.name,
                    description: detailCareer.description,
                    qualification: detailCareer.qualification,
                    overview: detailCareer.overview,
                    salary_min: detailCareer.salary_min,
                    salary_max: detailCareer.salary_max,
                    career_role_type_id: detailCareer.career_role_type_id,
                    career_experience_id: detailCareer.career_experience_id,
                    recruitment_role_id: detailCareer.recruitment_role
                      ? detailCareer.recruitment_role.id
                      : NULL,
                    is_posted: detailCareer.is_posted,
                    platforms: detailCareer.platforms,
                  });
                }}
                className={
                  "mt-2 max-w-fit md:mt-0 flex gap-2 border border-primarygreen rounded-[5px] px-4 py-1.5 h-8 self-center hover:cursor-pointer"
                }
              >
                <EditSquareIconSvg size={20} color={"#35763B"} />
                <p className={"text-primarygreen text-sm font-bold leading-5"}>
                  Edit Informasi Umum
                </p>
              </div>
            ) : (
              <div
                onClick={() => {
                  if (countQuestion > 0) {
                    setdrawedit(true);
                    setdataedit({
                      id: detailCareer.question.id,
                      name: detailCareer.question.name,
                      description: detailCareer.question.description,
                      question: detailCareer.question.details,
                    });
                  } else {
                    notification.error({
                      message: `Tidak Dapat Diedit karena tidak ada pertanyaan`,
                      duration: 3,
                    });
                  }
                }}
                className={
                  "mt-2 max-w-fit md:mt-0 flex gap-2 border border-primarygreen rounded-[5px] px-4 py-1.5 h-8 self-center hover:cursor-pointer"
                }
              >
                <EditSquareIconSvg size={20} color={"#35763B"} />
                <p className={"text-primarygreen text-sm font-bold leading-5"}>
                  Edit Pertanyaan Pelamar
                </p>
              </div>
            )}
          </div>
          {showCollapsible &&
            (tabActiveKey == "1" ? (
              <CareerDetail detailCareer={detailCareer} />
            ) : (
              <CareerQuestion
                detailCareer={detailCareer}
                renderType={renderType}
              />
            ))}
        </div>
        <CareerApplicant
          detailCareer={detailCareer}
          queryParams={queryParams}
          setQueryParams={setQueryParams}
          setSelectedName={setSelectedName}
          setSelectedStatus={setSelectedStatus}
          dataStatusApply={dataStatusApply}
          onFilterRecruitments={onFilterRecruitments}
          isAllowedToGetCareer={isAllowedToGetCareer}
          columnRecruitment={columnRecruitment}
          dataCareers={dataCareers}
          loadingCareers={loadingCareers}
          dataRawRCareers={dataRawRCareers}
          RESUME_GET={RESUME_GET}
          openDownloadModal={openDownloadModal}
          setOpenDownloadModal={setOpenDownloadModal}
          loadingResumeData={loadingResumeData}
          isOnClient={isOnClient}
          showLogoStatus={showLogoStatus}
          setShowLogoStatus={setShowLogoStatus}
          dataResume
        />
        <AccessControl hasPermission={CAREERS_V2_GET}>
          <DrawerDetailPelamar
            dataUpdateStatus={dataUpdateStatus}
            setDataUpdateStatus={setDataUpdateStatus}
            drawDetailPelamar={drawDetailPelamar}
            setDrawDetailPelamar={setDrawDetailPelamar}
            dataTerpilih={dataTerpilih}
            dataStatusApply={dataStatusApply}
            modalUpdateStatusNew={modalUpdateStatusNew}
            handleUpdateStatusNew={handleUpdateStatusNew}
            loadingUpdateNew={loadingUpdateNew}
            disableUpdateNew={disableUpdateNew}
            handleClickExportPelamar={handleClickExportPelamar}
            exportRejectPelamar={exportRejectPelamar}
            setModalUpdateStatusNew={setModalUpdateStatusNew}
          />
        </AccessControl>
        {modalUpdateStatusNew && (
          <ModalUbah
            title={`Konfirmasi Perubahan`}
            visible={modalUpdateStatusNew}
            onvisible={setModalUpdateStatusNew}
            onOk={handleUpdateStatusNew}
            onCancel={() => {
              setModalUpdateStatusNew(false);
              setDataUpdateStatus({});
            }}
            loading={loadingUpdateNew}
            disabled={disableUpdateNew}
          >
            <div className="space-y-4">
              <p className="">
                Anda telah melakukan perubahan pada kandidat{" "}
                <strong>{dataUpdateStatus.name}</strong>
                &nbsp;pada item berikut
              </p>
              <p className="font-bold">
                {`Status ${dataUpdateStatus.prev_recruitment_status_name} → ${dataUpdateStatus.recruitment_status_name}`}
              </p>

              <p>Apakah Anda yakin ingin menyimpan perubahan?</p>
            </div>
          </ModalUbah>
        )}
        <AccessControl hasPermission={CAREERS_V2_GET}>
          <ModalUbah
            title={`Konfirmasi Perubahan`}
            visible={modalUpdateStatus}
            onvisible={setModalUpdateStatus}
            onOk={handleUpdateStatus}
            onCancel={() => {
              setModalUpdateStatus(false);
              setDataUpdateStatus({});
            }}
            loading={loadingUpdate}
            disabled={disableUpdate}
          >
            <div className="space-y-4">
              <p className="">
                Anda telah melakukan perubahan pada kandidat{" "}
                <strong>{dataUpdateStatus.name}</strong>
                &nbsp;pada item berikut
              </p>
              <p className="font-bold">
                {`Status ${dataUpdateStatus.prev_recruitment_status_name} → ${dataUpdateStatus.recruitment_status_name}`}
              </p>

              <p>Apakah Anda yakin ingin menyimpan perubahan?</p>
            </div>
          </ModalUbah>
        </AccessControl>
        {/*drawer konfirmasi export data */}
        <AccessControl hasPermission={CAREERS_V2_GET}>
          <ModalEkspor
            title={`Konfirmasi Eksport`}
            visible={modalExportStatus}
            onvisible={setModalExportStatus}
            onOk={handleUpdateExport}
            onCancel={() => {
              setModalExportStatus(false);
              setDataExportStatus({});
            }}
            loading={loadingEkspor}
            disabled={disableEkspor}
          >
            <div className="space-y-4">
              <p className="">
                Anda akan melakukan eksport pada kandidat{" "}
                <strong>{dataExportStatus.name}</strong>
              </p>

              <p>Apakah Anda yakin ingin mengeksport?</p>
            </div>
          </ModalEkspor>
        </AccessControl>
        <AccessControl hasPermission={CAREER_V2_UPDATE}>
          {/* drawer edit pertanyaan */}
          <DrawerQuestionEdit
            title={"Edit Pertanyaan"}
            visible={drawedit}
            onvisible={setdrawedit}
            buttonOkText={"Update"}
            setdrawedit={setdrawedit}
            setdataedit={setdataedit}
            handleUpdateQuestion={handleUpdateQuestion}
            dataedit={dataedit}
            loadingEdit={loadingedit}
          />
        </AccessControl>
        <AccessControl hasPermission={CAREER_V2_UPDATE}>
          {/* drawer edit informasi */}
          <DrawerInformationEdit
            title={"Edit Informasi Umum"}
            visible={draweditinformation}
            onvisible={setdraweditinformation}
            buttonOkText={"Update"}
            setdraweditinformation={setdraweditinformation}
            setdataeditinformation={setdataeditinformation}
            handleEditInformation={handleEditInformation}
            dataeditinformation={dataeditinformation}
            dataExperience={dataExperience}
            dataRoleTypeList={dataRoleTypeList}
            dataRoles={dataRoles}
            loadingeditinformation={loadingeditinformation}
            sendEditData={sendEditData}
          />
        </AccessControl>
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const careerId = params.careerId;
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
      sidemenu: "career-management",
      careerId,
    },
  };
}

export default CareerDetailIndex;
