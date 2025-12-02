import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { LoadingOutlined } from "@ant-design/icons";
import {
  DatePicker,
  Empty,
  Form,
  Input,
  Select,
  Spin,
  Switch,
  TimePicker,
  notification,
} from "antd";
import moment from "moment";
// import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import CountUp from "react-countup";
import InfiniteScroll from "react-infinite-scroll-component";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import { useAxiosClient } from "hooks/use-axios-client";

import {
  COMPANY_DETAIL_GET,
  COMPANY_LOCATIONS_GET,
  COMPANY_LOG_GET,
  COMPANY_MAIN_BANKS_GET,
  COMPANY_MAIN_BANK_ADD,
  COMPANY_MAIN_BANK_DELETE,
  COMPANY_MAIN_BANK_UPDATE,
  COMPANY_MAIN_LOCATIONS_GET,
  COMPANY_MAIN_UPDATE,
  COMPANY_RELATIONSHIP_INVENTORIES_GET,
} from "lib/features";
import {
  generateStaticAssetUrl,
  getBase64,
  permissionWarningNotification,
} from "lib/helper";

import { CompanyService } from "apis/company";

import Buttonsys from "../../../components/button";
import DrawerBank from "../../../components/drawer/companies/mycompany/drawerMyCompanyBankCreate";
import DrawerAddRelasi from "../../../components/drawer/companies/mycompany/drawerMyCompanyRelasiCreate";
import DrawerCore from "../../../components/drawer/drawerCore";
import {
  BackIconSvg,
  CheckIconSvg,
  EditIconSvg,
  EmailIconSvg,
  LocationIconSvg,
  PhoneIconSvg,
  RefreshIconSvg,
  ShareIconSvg,
  SubLocationIconSvg,
  TrashIconSvg,
  WebIconSvg,
  XIconSvg,
} from "../../../components/icon";
import { InputRequired, RadioRequired } from "../../../components/input";
import Layout from "../../../components/layout-dashboard";
import st from "../../../components/layout-dashboard-management.module.css";
import ModalCore from "../../../components/modal/modalCore";
import { ModalEdit, ModalHapus } from "../../../components/modal/modalCustom";
import ActivityCompany from "../../../components/screen/company/activitycompany";
import BankCompany from "../../../components/screen/company/bankcompany";
import CompanyCard from "../../../components/screen/company/companycard";
import RelationView from "../../../components/screen/company/relationview";
import {
  TableCustom,
  TableCustomRelasi,
} from "../../../components/table/tableCustom";
import { H1, H2, Label } from "../../../components/typography";
import httpcookie from "cookie";

const MyCompanyIndex2 = ({ initProps, dataProfile, sidemenu }) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  /** Bank Management */
  const isAllowedToGetMainBanks = hasPermission(COMPANY_MAIN_BANKS_GET);
  const isAllowedToUpdateMainBank = hasPermission(COMPANY_MAIN_BANK_UPDATE);
  const isAllowedToDeleteMainBank = hasPermission(COMPANY_MAIN_BANK_DELETE);
  const isAllowedToAddMainBank = hasPermission(COMPANY_MAIN_BANK_ADD);
  /** Company detail management */
  const isAllowedToGetCompanyDetail = hasPermission(COMPANY_DETAIL_GET);
  const isAllowedToUpdateMainCompanyDetail = hasPermission(COMPANY_MAIN_UPDATE);
  /** Aktivitas management */
  const isAllowedToGetCompanyLog = hasPermission(COMPANY_LOG_GET);
  /** Inventory management */
  const isAllowedToGetCompanyRelationshipInventories = hasPermission(
    COMPANY_RELATIONSHIP_INVENTORIES_GET
  );
  /** Locations management */
  const isAllowedToGetMainLocations = hasPermission(COMPANY_MAIN_LOCATIONS_GET);
  const isAllowedToGetLocations = hasPermission(COMPANY_LOCATIONS_GET);
  const canSeeAllLocations =
    isAllowedToGetMainLocations || isAllowedToGetLocations;

  const rt = useRouter();
  const axiosClient = useAxiosClient();

  const tok = initProps;
  const [instanceForm] = Form.useForm();
  var activeTab = "profile";
  const { active } = rt.query;
  if (active) {
    activeTab = active;
  }

  //useState
  const [patharr, setpatharr] = useState([]);
  const [refresh, setRefresh] = useState(-1);
  const [rawdata, setrawdata] = useState({
    id: "",
    name: "",
    address: "",
    phone_number: "",
    image_logo: "",
    singkatan: "",
    tanggal_pkp: null,
    penanggung_jawab: "",
    npwp: "",
    fax: "",
    email: "",
    website: "",
    check_in_time: null,
    autocheckout: null,
    role: "",
    induk_level_1_count: "",
    induk_level_2_count: "",
    induk_level_3_count: "",
    relationship_inventories: [],
  });
  const [displaydata, setdisplaydata] = useState({
    id: "",
    name: "",
    address: "",
    phone_number: "",
    image_logo: "",
    company_logo: null, // File
    singkatan: "",
    tanggal_pkp: null,
    penanggung_jawab: "",
    npwp: "",
    fax: "",
    email: "",
    website: "",
    check_in_time: null,
    autocheckout: null,
  });
  const [hapusbankdata, sethapusbankdata] = useState({
    id: "",
  });
  const [editbankdata, seteditbankdata] = useState({
    id: "",
    name: "",
    account_number: "",
    owner: "",
    currency: "",
    color_first: "from-state1",
    color_second: "to-state2",
  });
  const [isenabled, setisenabled] = useState(false);
  //EDIT PROFILE
  const [editable, seteditable] = useState(false);
  const [modaledit, setmodaledit] = useState(false);
  const [praloadingedit, setpraloadingedit] = useState(true);
  const [editloading, seteditloading] = useState(false);
  //ACTIVITY
  const [rawlogs, setrawlogs] = useState({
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
  const [logs, setlogs] = useState([]);
  const [hasmore, sethasmore] = useState(true);
  const [page, setpage] = useState(1);
  //BANKS
  const [banks, setbanks] = useState([]);
  //create
  const [bankdrawer, setbankdrawer] = useState(false);
  //edit
  const [bankdraweredit, setbankdraweredit] = useState(false);
  const [bankloadingedit, setbankloadingedit] = useState(false);
  //delete
  const [bankmodalhapus, setbankmodalhapus] = useState(false);
  const [bankloadinghapus, setbankloadinghapus] = useState(false);
  //RELASI
  const [viewrelasi, setviewrelasi] = useState(false);
  const [datarawrelasi, setdatarawrelasi] = useState({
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
  const [datarelasi, setdatarelasi] = useState([]);
  const [pagerelasi, setpagerelasi] = useState(1);
  const [rowsrelasi, setrowsrelasi] = useState(6);
  const [loadingrelasi, setloadingrelasi] = useState(false);
  const [drawerelasi, setdrawerelasi] = useState(false);
  //relasi-update
  const [drawerupdaterelasi, setdrawerupdaterelasi] = useState(false);
  const [fetchingmodel, setfetchingmodel] = useState(false);
  // const [dataupdaterelasi, setdataupdaterelasi] = useState({
  //   id: null,
  //   subject_id: null,
  //   relationship_id: null,
  //   connected_id: null,
  //   is_inverse: null,
  //   relationship: {
  //     id: null,
  //     relationship_type: "",
  //     inverse_relationship_type: "",
  //   },
  //   inventory: {},
  // });
  const [dataApiupdate, setdataApiupdate] = useState({
    id: null,
    relationship_id: null,
    connected_id: null,
    backup_connected_id: null,
    is_inverse: null,
    from_inverse: null,
    type_id: null,
  });
  const [displaydatarelations, setdisplaydatarelations] = useState([]);
  const [relationnameupdate, setrelationnameupdate] = useState("");
  const [relationnameddupdate, setrelationnameddupdate] = useState(false);
  const [relationselectedidxupdate, setrelationselectedidxupdate] =
    useState(-1);
  const [relationselectedisinverseupdate, setrelationselectedisinverseupdate] =
    useState(-1);
  const [detailtipeupdate, setdetailtipeupdate] = useState(-9);
  const [detailtipedataupdate, setdetailtipedataupdate] = useState([]);
  // const [disabledupdate, setdisabledupdate] = useState(true);
  const [loadingupdate, setloadingupdate] = useState(false);
  const [sublocdata, setsublocdata] = useState(null);
  const [subloctrig, setsubloctrig] = useState(-1);
  const [triggerupdaterelasi, settriggerupdaterelasi] = useState(0);
  //relasi-delete
  const [datadeleterelasi, setdatadeleterelasi] = useState({
    id: null,
    subject_id: null,
    relationship_id: null,
    connected_id: null,
    is_inverse: null,
    relationship: {
      id: null,
      relationship_type: "",
      inverse_relationship_type: "",
    },
    inventory: {},
  });
  const [modaldeleterelasi, setmodaldeleterelasi] = useState(false);
  const [loadingdeleterelasi, setloadingdeleterelasi] = useState(false);
  const [triggerdeleterelasi, settriggerdeleterelasi] = useState(0);

  //columns table items
  const columnrelasi = [
    {
      title: "No",
      dataIndex: "num",
      render: (text, record, index) => {
        return {
          children: <>{datarawrelasi.from + index}</>,
        };
      },
    },
    {
      title: "Tipe Relasi",
      dataIndex: "relationship_type",
      render: (text, record, index) => {
        return {
          children: <>{record.relationship_name}</>,
        };
      },
      sorter: (a, b) => a.mig_id - b.mig_id,
    },
    {
      title: "Nama Model",
      dataIndex: "model_name",
      render: (text, record, index) => {
        return {
          children: <>{record.model_name}</>,
        };
      },
    },
    {
      title: "Lokasi",
      dataIndex: "location_inventory",
      render: (text, record, index) => {
        return {
          children: <>{record.location_name}</>,
        };
      },
    },
    {
      title: "Opsi",
      dataIndex: "option",
      render: (text, record, index) => {
        return {
          children: (
            <div className="flex items-center">
              <div className="mx-1">
                <Buttonsys
                  type="default"
                  onClick={() => {
                    setdataApiupdate({
                      ...dataApiupdate,
                      id: record.id,
                      relationship_id: record.relationship_id,
                      connected_id: record.connected_id,
                      backup_connected_id: record.connected_id,
                      is_inverse: record.is_inverse,
                      from_inverse: record.from_inverse,
                      type_id: -3,
                    });
                    setrelationnameupdate(record.relationship_name);
                    setrelationselectedidxupdate(
                      displaydatarelations
                        .map((doc, idx) => ({ ...doc, index: idx }))
                        .filter(
                          (doc, idx) => doc.id === record.relationship_id
                        )[0].index
                    );
                    setrelationselectedisinverseupdate(!record.is_inverse);
                    setdetailtipeupdate(-3);
                    setdrawerupdaterelasi(true);
                  }}
                >
                  <EditIconSvg size={15} color={`#35763B`} />
                </Buttonsys>
              </div>
              <div className="mx-1">
                <Buttonsys
                  type="default"
                  color="danger"
                  onClick={() => {
                    setmodaldeleterelasi(true);
                    setdatadeleterelasi(record);
                  }}
                >
                  <TrashIconSvg size={15} color={`#BF4A40`} />
                </Buttonsys>
              </div>
            </div>
          ),
        };
      },
    },
  ];

  const [loadingfoto, setloadingfoto] = useState(false);

  //handler
  const onChangeGambar = async (e) => {
    setloadingfoto(true);

    const blobFile = e.target.files[0];
    const base64Data = await getBase64(blobFile);

    setdisplaydata({
      ...displaydata,
      image_logo: base64Data,
      company_logo: blobFile,
    });

    setloadingfoto(false);
  };

  const onChangeInput = (e) => {
    setdisplaydata({
      ...displaydata,
      [e.target.name]: e.target.value,
    });
  };
  const onChangeInputBankEdit = (e) => {
    seteditbankdata({
      ...editbankdata,
      [e.target.name]: e.target.value,
    });
  };
  const onChangeRadioBankEdit = (e) => {
    seteditbankdata({
      ...editbankdata,
      [e.target.name]: e.target.value,
    });
  };
  const fetchDataMoreLogs = () => {
    if (!isAllowedToGetCompanyLog) {
      sethasmore(false);
      return;
    }

    if (logs.length >= rawlogs.total || logs.length === 0) {
      sethasmore(false);
    } else {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyLog?id=${displaydata.id}&page=${page}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(tok),
          },
        }
      )
        .then((res4) => res4.json())
        .then((res5) => {
          setlogs((prev) => prev.concat(res5.data.data));
          setpage((prev) => prev + 1);
        });
    }
  };
  const handleEdit = () => {
    if (displaydata.address === "") {
      setdisplaydata({
        ...displaydata,
        address: "-",
      });
    }
    if (displaydata.phone_number === "") {
      setdisplaydata({
        ...displaydata,
        phone_number: "-",
      });
    }
    if (displaydata.name === "" || displaydata.name === undefined) {
      notification.error({
        message: "Nama Perusahaan wajib diisi!",
      });
      return;
    }

    seteditloading(true);

    const updatePayload = { ...displaydata };
    if ("image_logo" in updatePayload) {
      delete updatePayload["image_logo"];
    }

    CompanyService.updateMainCompany(axiosClient, updatePayload)
      .then((response) => {
        const res2 = response.data;

        setmodaledit(false);
        seteditloading(false);
        if (res2.success) {
          seteditable(false);
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setTimeout(() => {
            setRefresh((prev) => prev + 1);
          }, 500);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      })
      .catch(() => {
        notification["error"]({
          message: "Terjadi kesalahan saat memperbarui detail company",
          duration: 3,
        });
      });
  };

  const handleDeleteBank = () => {
    setbankloadinghapus(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteMainBank?id=${hapusbankdata.id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setbankloadinghapus(false);
        setbankmodalhapus(false);
        if (res2.success) {
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setTimeout(() => {
            rt.push(`/company/myCompany`);
          }, 500);
        } else {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };
  const handleEditBank = () => {
    setbankloadingedit(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateMainBank`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editbankdata),
    })
      .then((res) => res.json())
      .then((res2) => {
        setbankloadingedit(false);
        setbankdraweredit(false);
        if (res2.success) {
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setTimeout(() => {
            rt.push(`/company/myCompany`);
          }, 500);
        } else {
          notification["error"]({
            message: res2.erroInfo.status_detail,
            duration: 3,
          });
        }
      });
  };
  const handleUpdateRelationshipItem = () => {
    setloadingupdate(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/updateRelationshipInventory`,
      {
        method: "PUT",
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataApiupdate),
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setloadingupdate(false);
        setdrawerupdaterelasi(false);
        settriggerupdaterelasi((prev) => prev + 1);
        if (res2.success) {
          setdataApiupdate({
            subject_id: Number(dataProfile.data.company.id),
            relationship_id: null,
            is_inverse: null,
            type_id: null,
            connected_id: null,
            backup_connected_id: null,
          });
          setrelationnameupdate("");
          setsublocdata(null);
          setrelationselectedidxupdate(-1);
          setrelationselectedisinverseupdate(-1);
          setsubloctrig(-1);
          notification["success"]({
            message: "Relationship Item berhasil ditambahkan",
            duration: 3,
          });
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };
  const handleDeleteRelationshipItem = () => {
    setloadingdeleterelasi(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteRelationshipInventory`,
      {
        method: "DELETE",
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: Number(datadeleterelasi.id),
        }),
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setloadingdeleterelasi(false);
        setmodaldeleterelasi(false);
        settriggerdeleterelasi((prev) => prev + 1);
        if (res2.success) {
          notification["success"]({
            message: "Relationship Company berhasil dihapus",
            duration: 3,
          });
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };

  //useEffect
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRelationships`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setdisplaydatarelations(res2.data);
      });
  }, []);
  useEffect(() => {
    if (subloctrig !== -1) {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getRelationshipInventoryDetailList?type_id=${subloctrig}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
          },
        }
      )
        .then((res) => res.json())
        .then((res2) => {
          setsublocdata(res2.data.children);
        });
    } else if (detailtipeupdate !== -10) {
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getFilterInventories`, {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      })
        .then((res) => res.json())
        .then((res2) => {
          setdetailtipedataupdate(res2.data);
          // dataApiupdate.type_id === -3 && setdetailtipedataupdate([res2.data])
          // dataApiupdate.type_id === -1 && setdetailtipedataupdate(res2.data)
          // dataApiupdate.type_id === -2 && setdetailtipedataupdate(res2.data)
          // dataApiupdate.type_id === -4 && setdetailtipedataupdate(res2.data.data)
        });
    }
  }, [detailtipeupdate, subloctrig]);

  //useEffect
  useEffect(() => {
    if (!isAllowedToGetCompanyDetail) {
      permissionWarningNotification("Mendapatkan", "Detail Company");
      setdisplaydata({
        name: "-",
        singkatan: "-",
        address: "-",
        penanggung_jawab: "-",
        tanggal_pkp: null,
        npwp: "-",
        email: "-",
        phone_number: "-",
        website: "-",
        image_logo: "/image/Company.png",
        company_logo: null,
        fax: "-",
        check_in_time: null,
        autocheckout: null,
      });
      setpraloadingedit(false);
      return;
    }

    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyDetail?id=${dataProfile.data.company.id}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(tok),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        var temp2 = rt.pathname.split("/").slice(1);
        temp2[temp2.length - 1] = res2.data.name;
        setpatharr(temp2);
        setrawdata(res2.data);
        setdisplaydata({
          id: res2.data.id,
          name: res2.data.name,
          address: res2.data.address,
          phone_number: res2.data.phone_number,
          image_logo: generateStaticAssetUrl(res2.data.company_logo?.link),
          // image_logo:
          //   res2.data.image_logo === "-" || res2.data.image_logo === ""
          //     ? "/image/Company.png"
          //     : res2.data.image_logo,
          singkatan: res2.data.singkatan,
          tanggal_pkp: res2.data.tanggal_pkp ?? null,
          penanggung_jawab: res2.data.penanggung_jawab,
          npwp: res2.data.npwp,
          fax: res2.data.fax,
          email: res2.data.email,
          website: res2.data.website,
          check_in_time: res2.data?.check_in_time ?? null,
          autocheckout: res2.data?.autocheckout ?? null,
        });
        setisenabled(res2.data.is_enabled);
        return res2.data.id;
      })
      .then((res3) => {
        if (!isAllowedToGetCompanyLog) {
          permissionWarningNotification(
            "Mendapatkan",
            "Riwayat Aktivitas Company"
          );
          setpraloadingedit(false);
          return;
        }

        fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyLog?id=${res3}&page=${page}`,
          {
            method: `GET`,
            headers: {
              Authorization: JSON.parse(tok),
            },
          }
        )
          .then((res4) => res4.json())
          .then((res5) => {
            setrawlogs(res5.data);
            setlogs(res5.data.data);
            setpage((prev) => prev + 1);
            setpraloadingedit(false);
          });
      });
  }, [isAllowedToGetCompanyDetail, isAllowedToGetCompanyLog, refresh]);

  useEffect(() => {
    if (!isAllowedToGetMainBanks) {
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getMainBanks`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(tok),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setbanks(res2.data);
      });
  }, [bankloadinghapus, bankloadingedit, bankdrawer, isAllowedToGetMainBanks]);

  useEffect(() => {
    if (viewrelasi === true) {
      if (!isAllowedToGetCompanyRelationshipInventories) {
        permissionWarningNotification(
          "Mendapatkan",
          "Relasi Inventory Company"
        );
        // setloadingrelasi(false);
        return;
      }

      setloadingrelasi(true);
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyRelationshipInventory?id=${dataProfile.data.company.id}&page=${pagerelasi}&rows=${rowsrelasi}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
          },
        }
      )
        .then((res) => res.json())
        .then((res2) => {
          setdatarawrelasi(res2.data);
          setdatarelasi(res2.data.data);
          setloadingrelasi(false);
        });
    }
  }, [
    viewrelasi,
    drawerelasi,
    triggerdeleterelasi,
    triggerupdaterelasi,
    isAllowedToGetCompanyRelationshipInventories,
  ]);

  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={patharr}
      st={st}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {praloadingedit ? null : (
          <div className="lg:col-span-3 flex flex-col shadow-md rounded bg-white mx-6 md:m-0">
            <Spin spinning={editloading}>
              <Form form={instanceForm} initialValues={displaydata}>
                <div className="max-h-24 relative">
                  <img
                    src={`/image/Rectangle.png`}
                    alt=""
                    className="object-cover max-h-24 w-full rounded-t"
                  />
                  <div className="absolute -bottom-1/2 left-1/2">
                    <div className="relative -left-1/2 bg-white rounded-full">
                      <img
                        src={displaydata.image_logo}
                        alt=""
                        className="object-contain w-24 h-24 rounded-full"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-14 flex flex-col justify-center text-center">
                  {editable && (
                    <div className=" flex mx-auto mb-5">
                      <Buttonsys
                        type="primaryInput"
                        onChangeGambar={onChangeGambar}
                      >
                        {loadingfoto ? (
                          <LoadingOutlined style={{ marginRight: `0.5rem` }} />
                        ) : (
                          <RefreshIconSvg size={15} color={`#ffffff`} />
                        )}
                        Atur Ulang
                      </Buttonsys>
                    </div>
                  )}
                  {editable ? (
                    <div className={`flex flex-col px-5`}>
                      <div className="flex">
                        <Label>Nama Perusahaan</Label>
                        <span className="namaField"></span>
                        <style jsx>
                          {`
                                            .namaField::before{
                                                content: '*';
                                                color: red;
                                            }
                                        `}
                        </style>
                      </div>
                      <Form.Item
                        name="name"
                        rules={[
                          {
                            required: true,
                            message: "Nama Perusahaan wajib diisi",
                          },
                        ]}
                      >
                        <Input
                          name="name"
                          defaultValue={rawdata.name}
                          onChange={onChangeInput}
                        ></Input>
                      </Form.Item>
                    </div>
                  ) : (
                    <div className="px-2">
                      <H1>{rawdata.name ?? "-"}</H1>
                    </div>
                  )}
                  <Label>{rawdata.singkatan ?? "-"}</Label>
                </div>
                {editable ? (
                  <div className="flex flex-wrap justify-center items-center mt-5 gap-2">
                    <Buttonsys
                      type="default"
                      onClick={() => {
                        seteditable(false);
                        setdisplaydata(rawdata);
                      }}
                    >
                      <div className="flex space-x-2 whitespace-nowrap">
                        <XIconSvg size={15} color={`#35763B`} />
                        <p>Batalkan</p>
                      </div>
                    </Buttonsys>
                    <Buttonsys
                      type="primary"
                      submit={true}
                      onClick={() => {
                        instanceForm.submit();
                        setmodaledit(true);
                      }}
                      disabled={!isAllowedToUpdateMainCompanyDetail}
                    >
                      <div className="flex space-x-2">
                        <CheckIconSvg size={15} color={`#ffffff`} />
                        <p>Simpan</p>
                      </div>
                    </Buttonsys>
                  </div>
                ) : (
                  <div
                    className="mt-5 flex justify-center items-center cursor-pointer"
                    onClick={() => {
                      seteditable(true);
                    }}
                  >
                    <div className="mr-1 ">
                      <EditIconSvg size={20} color={`#35763B`} />
                    </div>
                    <Label color="green">Sunting Profil</Label>
                  </div>
                )}
                <CompanyCard
                  isenabled={isenabled}
                  editable={editable}
                  rawdata={rawdata}
                  onChangeInput={onChangeInput}
                  displaydata={displaydata}
                  setdisplaydata={setdisplaydata}
                />
              </Form>
              <ModalEdit
                title={`Konfirmasi Edit Perusahaan`}
                visible={modaledit}
                onCancel={() => {
                  setmodaledit(false);
                }}
                footer={
                  <div className="flex justify-between items-center">
                    <Buttonsys
                      type="default"
                      onClick={() => {
                        setmodaledit(false);
                      }}
                    >
                      Batalkan
                    </Buttonsys>
                    <Buttonsys type="primary" onClick={handleEdit}>
                      <CheckIconSvg size={15} color={`#ffffff`} />
                      Simpan
                    </Buttonsys>
                  </div>
                }
              ></ModalEdit>
            </Spin>
          </div>
        )}
        <div className="lg:col-span-9 flex flex-col gap-5">
          {/* Location */}
          <div className="flex flex-col shadow-md rounded-md bg-white p-8 mx-6 md:mx-0">
            <div className="flex justify-between items-center">
              <H1>Lokasi</H1>
              <div
                onClick={() => {
                  if (!canSeeAllLocations) {
                    permissionWarningNotification(
                      "Melihat",
                      "Daftar Semua Lokasi"
                    );
                    return;
                  }
                  rt.push(`/company/myCompany/locations?id=${displaydata.id}`);
                }}
              >
                <Label color="green" cursor="pointer">
                  Lihat Semua
                </Label>
              </div>
            </div>
            <div className="flex flex-col md:flex-row mt-5 gap-2">
              <div className="md:w-4/12 p-5 rounded-md bg-state2 flex justify-between items-center ">
                <LocationIconSvg size={50} color={"#FFFFFF"} />
                <div className="flex flex-col items-center">
                  <p className="text-2xl text-white font-bold mb-0">
                    <CountUp end={rawdata.induk_level_1_count} />
                  </p>
                  <p className="text-sm text-white mb-0">Induk</p>
                </div>
              </div>
              <div className="md:w-4/12 p-5 rounded-md bg-state3 flex justify-between items-center ">
                <SubLocationIconSvg size={50} color={"#FFFFFF"} />
                <div className="flex flex-col items-center">
                  <p className="text-2xl text-white font-bold mb-0">
                    <CountUp end={rawdata.induk_level_2_count} />
                  </p>
                  <p className="text-sm text-white mb-0">Sub Induk 1</p>
                </div>
              </div>
              <div className="md:w-4/12 p-5 rounded-md bg-state4 flex justify-between items-center ">
                <SubLocationIconSvg size={50} color={"#FFFFFF"} />
                <div className="flex flex-col items-center">
                  <p className="text-2xl text-white font-bold mb-0">
                    <CountUp end={rawdata.induk_level_3_count} />
                  </p>
                  <p className="text-sm text-white mb-0">Sub Lokasi Induk 1</p>
                </div>
              </div>
            </div>
          </div>
          {viewrelasi ? (
            <RelationView
              setviewrelasi={setviewrelasi}
              setdrawerelasi={setdrawerelasi}
              datarelasi={datarelasi}
              setdatarelasi={setdatarelasi}
              columnrelasi={columnrelasi}
              loadingrelasi={loadingrelasi}
              setloadingrelasi={setloadingrelasi}
              rowsrelasi={rowsrelasi}
              datarawrelasi={datarawrelasi}
              initProps={initProps}
              setpagerelasi={setpagerelasi}
              dataProfile={dataProfile}
              setdatarawrelasi={setdatarawrelasi}
              drawerelasi={drawerelasi}
              drawerupdaterelasi={drawerupdaterelasi}
              setdrawerupdaterelasi={setdrawerupdaterelasi}
              handleUpdateRelationshipItem={handleUpdateRelationshipItem}
              loadingupdate={loadingupdate}
              setrelationnameddupdate={setrelationnameddupdate}
              relationnameddupdate={relationnameddupdate}
              relationnameupdate={relationnameupdate}
              displaydatarelations={displaydatarelations}
              // setdisabledadd={setdis}
              relationselectedidxupdate={relationselectedidxupdate}
              relationselectedisinverseupdate={relationselectedisinverseupdate}
              setrelationnameupdate={setrelationnameupdate}
              dataApiupdate={dataApiupdate}
              setdataApiupdate={setdataApiupdate}
              setrelationselectedidxupdate={setrelationselectedidxupdate}
              setrelationselectedisinverseupdate={
                setrelationselectedisinverseupdate
              }
              fetchingmodel={fetchingmodel}
              setfetchingmodel={setfetchingmodel}
              setdetailtipedataupdate={setdetailtipedataupdate}
              detailtipedataupdate={detailtipedataupdate}
              modaldeleterelasi={modaldeleterelasi}
              setmodaldeleterelasi={setmodaldeleterelasi}
              loadingdeleterelasi={loadingdeleterelasi}
              handleDeleteRelationshipItem={handleDeleteRelationshipItem}
              datadeleterelasi={datadeleterelasi}
            />
          ) : (
            <div className="flex flex-col md:flex-row gap-5">
              <div className="md:w-6/12 flex flex-col mx-6 md:mx-0 gap-5">
                {/* Bank */}
                <BankCompany
                  COMPANY_MAIN_BANKS_GET={COMPANY_MAIN_BANKS_GET}
                  banks={banks}
                  isAllowedToUpdateMainBank={isAllowedToUpdateMainBank}
                  seteditbankdata={seteditbankdata}
                  setbankdraweredit={setbankdraweredit}
                  isAllowedToAddMainBank={isAllowedToAddMainBank}
                  isAllowedToDeleteMainBank={isAllowedToDeleteMainBank}
                  sethapusbankdata={sethapusbankdata}
                  setbankmodalhapus={setbankmodalhapus}
                  bankdrawer={bankdrawer}
                  setbankdrawer={setbankdrawer}
                  bankdraweredit={bankdraweredit}
                  initProps={initProps}
                  handleEditBank={handleEditBank}
                  bankloadingedit={bankloadingedit}
                  editbankdata={editbankdata}
                  onChangeInputBankEdit={onChangeInputBankEdit}
                  onChangeRadioBankEdit={onChangeRadioBankEdit}
                  bankmodalhapus={bankmodalhapus}
                  hapusbankdata={hapusbankdata}
                  handleDeleteBank={handleDeleteBank}
                />
                {/* Relationship */}
                <div className="flex flex-col shadow-md rounded-md bg-white p-8 h-full">
                  <div className="flex justify-between items-center">
                    <H1>Relasi</H1>
                    <div
                      onClick={() => {
                        setviewrelasi(true);
                      }}
                    >
                      <Label color="green" cursor="pointer">
                        Lihat Semua
                      </Label>
                    </div>
                  </div>
                  {rawdata.relationship_inventories.map((doc, idx) => {
                    if (idx <= 2) {
                      return (
                        <div className="flex items-center mt-5">
                          <ShareIconSvg size={25} color={`#000000`} />
                          <div className="flex flex-col ml-2">
                            <H2>{doc.relationship_total}</H2>
                            <Label>{doc.relationship_name}</Label>
                          </div>
                        </div>
                      );
                    }
                  })}
                </div>
              </div>
              {/* Aktivitas */}
              <ActivityCompany
                praloadingedit={praloadingedit}
                logs={logs}
                fetchDataMoreLogs={fetchDataMoreLogs}
                hasmore={hasmore}
              />
            </div>
          )}
        </div>
      </div>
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
      sidemenu: "51",
    },
  };
}

export default MyCompanyIndex2;
