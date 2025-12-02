import { SearchOutlined } from "@ant-design/icons";
import { Button, Input, Select, Table, TreeSelect, notification } from "antd";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import Link from "next/link";
import { useRouter } from "next/router";
import QueryString from "qs";
import { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import {
  COMPANY_CLIENTS_GET,
  COMPANY_LOCATIONS_GET,
  REQUESTERS_GET,
  REQUESTER_ADD,
} from "lib/features";
import {
  generateStaticAssetUrl,
  permissionWarningNotification,
} from "lib/helper";

import Layout from "../../../components/layout-dashboard-management";
import st from "../../../components/layout-dashboard-management.module.css";
import { createKeyPressHandler } from "../../../lib/helper";
import httpcookie from "cookie";

// function modifData(dataa) {
//   for (var i = 0; i < dataa.length; i++) {
//     dataa[i]["key"] = dataa[i].id;
//     dataa[i]["value"] = dataa[i].id;
//     dataa[i]["title"] = dataa[i].name;
//     dataa[i]["children"] = dataa[i].members;
//     delete dataa[i].members;
//     if (dataa[i].children) {
//       modifData(dataa[i].children);
//     }
//   }
//   return dataa;
// }

function Requesters({
  initProps,
  dataProfile,
  dataListRequester,
  dataCompanyList,
  sidemenu,
}) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetRequesterList = hasPermission(REQUESTERS_GET);
  const isAllowedToAddRequester = hasPermission(REQUESTER_ADD);
  const isAllowedToGetLocations = hasPermission(COMPANY_LOCATIONS_GET);
  const isAllowedToGetCompanyClientList = hasPermission(COMPANY_CLIENTS_GET);

  const rt = useRouter();

  const [queryParams, setQueryParams] = useQueryParams({
    name: withDefault(StringParam, undefined),
    company_id: withDefault(NumberParam, undefined),
    location_id: withDefault(NumberParam, undefined),
    is_enabled: withDefault(NumberParam, undefined),
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 10),
  });

  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);
  const { originPath } = rt.query;
  const [rawdata, setrawdata] = useState({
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

  //useState
  const [praloading, setpraloading] = useState(true);
  const [datarawloading, setdatarawloading] = useState(false);
  const [datarawloading2, setdatarawloading2] = useState(false);
  const [dataKK, setDataSource] = useState([]);
  const [rowstate, setrowstate] = useState(0);
  const [datacompany, setdatacompany] = useState([]);
  const [datalokasi, setdatalokasi] = useState([]);
  //state order
  //state value
  const [loadinglokasi, setloadinglokasi] = useState(true);

  //filtering
  const onChangeSearch = (e) => {
    setQueryParams({
      name: e.target.value === "" ? undefined : e.target.value,
      page: 1,
    });
  };

  const onChangeAsalCompany = (value) => {
    setQueryParams({
      company_id: value,
      location_id: undefined,
      page: 1,
    });

    /** Always reset the datalokasi state */
    setdatalokasi([]);
  };
  const onChangeAsalLokasi = (value) => {
    setQueryParams({
      location_id: value,
      page: 1,
    });
  };
  const onChangeStatus = (value) => {
    setQueryParams({
      is_enabled: value === undefined ? undefined : Number(Boolean(value)),
      page: 1,
    });
  };
  const [triggerRefetchAgentList, setTriggerRefetchAgentList] = useState(0);
  const onFinalClick = () => {
    setTriggerRefetchAgentList((prev) => ++prev);
  };

  const { onKeyPressHandler } = createKeyPressHandler(onFinalClick, "Enter");

  const columnsDD = [
    {
      dataIndex: "profil_image",
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: (
            <>
              <img
                src={record.profile_image}
                alt="imageProfile"
                className=" object-cover w-10 h-10 rounded-full"
              />
            </>
          ),
        };
      },
      // render: (text, record, index) => (
      //     <>
      //         <img src={record.profile_image} alt="imageProfile" className=" object-cover w-10 h-10 rounded-full" />
      //     </>
      // )
    },
    // {
    //     title: 'ID',
    //     dataIndex: 'user_id',
    //     // sorter: (a, b) => a.user_id - b.user_id,
    //     // sortDirections: ['descend', 'ascend'],
    //     render: (text, record, index) => {
    //         return {
    //             // props: {
    //             //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
    //             // },
    //             children:
    //                 <>
    //                     {record.user_id}
    //                 </>
    //         }
    //     }
    // },
    {
      title: "Nama",
      dataIndex: "name",
      // sorter: (a, b) => a.fullname.localeCompare(b.fullname),
      // sortDirections: ['descend', 'ascend'],
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: <>{record.name}</>,
        };
      },
    },
    {
      title: "Email",
      dataIndex: "email",
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: <>{record.email}</>,
        };
      },
    },
    {
      title: "Posisi",
      dataIndex: "position",
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: <>{record.position}</>,
        };
      },
    },
    {
      title: "No. Handphone",
      dataIndex: "phone_number",
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: <>{record.phone_number}</>,
        };
      },
    },
    {
      title: "Asal Perusahaan",
      dataIndex: "company_name",
      render: (text, record, index) => {
        return {
          // props: {
          //     style: { backgroundColor: index % 2 == 1 ? '#f2f2f2' : '#fff' },
          // },
          children: <>{record.company_name}</>,
        };
      },
    },
    {
      title: "Status",
      dataIndex: "is_enabled",
      render: (text, record, index) => {
        return {
          children: (
            <>
              {record.is_enabled ? (
                <div className="rounded-md w-auto h-auto px-1 text-center py-1 bg-blue-100 border border-blue-200 text-blue-600">
                  Aktif
                </div>
              ) : (
                <div className="rounded-md w-auto h-auto px-1 text-center py-1 bg-red-100 border border-red-200 text-red-600">
                  Non-aktif
                </div>
              )}
            </>
          ),
        };
      },
    },
    // {
    //     title: '\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0',
    //     dataIndex: 'actionss',
    //     render: (text, record, index) => {
    //         return {
    //             children:
    //                 <>
    //                     {/* {
    //                         actions[index] ?
    //                             <>{actions[index]} */}
    //                     {
    //                         [114, 115, 116, 118, 133].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
    //                             <Button onClick={() => { rt.push(`/admin/requesters/${record.user_id}`) }} style={{ paddingTop: `0`, paddingBottom: `0.3rem` }}>
    //                                 <EditOutlined />
    //                             </Button>
    //                             :
    //                             null
    //                     }
    //                     {/* </>
    //                             :
    //                             null
    //                     } */}
    //                 </>
    //         }
    //     }
    // }
  ];

  //useEffect
  useEffect(() => {
    if (!isAllowedToGetRequesterList) {
      permissionWarningNotification("Mendapatkan", "Daftar Requester");
      setpraloading(false);
      return;
    }

    const isCompanyAndLocationUndefined =
      queryParams.location_id === undefined &&
      queryParams.company_id === undefined;
    const companyIdValue = isCompanyAndLocationUndefined
      ? undefined
      : [queryParams.location_id, queryParams.company_id].filter(
          (el) => el !== undefined
        )[0];

    const queryPayload = QueryString.stringify(
      {
        name: queryParams.name,
        is_enabled: queryParams.is_enabled,
        company_id: companyIdValue,
        page: queryParams.page,
        rows: queryParams.rows,
      },
      { addQueryPrefix: true }
    );

    const fetchData = async () => {
      setpraloading(true);
      // setdatarawloading(true);
      // setdatarawloading2(true);
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getRequesterList${queryPayload}`,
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
          setrawdata(res2.data);
          // setdatarawloading(false);
          // setdatarawloading2(false);

          var dataDD = [];
          if (!res2) {
            dataDD = [];
            notification["error"]({
              message: res2.message.errorInfo.status_detail,
              duration: 3,
            });
            rt.push("/dashboard/admin");
          } else {
            dataDD = res2.data.data.map((doc, idx) => {
              return {
                id: doc.id,
                profile_image: generateStaticAssetUrl(doc.profile_image?.link),
                // profile_image:
                //   doc.profile_image === "" || doc.profile_image === "-"
                //     ? `/default-users.jpeg`
                //     : doc.profile_image,
                name: doc.name,
                email: doc.email,
                phone_number: doc.phone_number,
                company_id: doc.company_id,
                company_name: doc.company_name,
                is_enabled: doc.is_enabled,
                position: doc.position,
              };
            });
          }
          // setdataraw(res2.data);
          setDataSource(dataDD);
          setpraloading(false);
        });
    };

    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [
    isAllowedToGetRequesterList,
    triggerRefetchAgentList,
    queryParams.name,
    queryParams.is_enabled,
    queryParams.company_id,
    queryParams.location_id,
    queryParams.rows,
    queryParams.page,
  ]);

  useEffect(() => {
    if (!isAllowedToGetCompanyClientList) {
      setdatarawloading(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyClientList`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setdatacompany(res2.data);
        setdatarawloading(false);
      });
  }, [isAllowedToGetCompanyClientList]);

  useEffect(() => {
    if (!isAllowedToGetLocations) {
      setdatarawloading2(false);
      return;
    }

    const queryPayload = QueryString.stringify(
      {
        company_id: queryParams.company_id,
      },
      { addQueryPrefix: true }
    );

    setloadinglokasi(true);
    fetch(
      // `${process.env.NEXT_PUBLIC_BACKEND_URL}/getLocations${
      //   location_id1 !== "" ? `?company_id=${company_id1}` : ``
      // }`,
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getLocations${queryPayload}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (queryParams.company_id !== undefined) {
          res2.data.children
            ? setdatalokasi(res2.data.children)
            : setdatalokasi([]);
          setloadinglokasi(false);
          var selectedBranchClient = {};
          const recursiveSearchBranchClient = (doc, key) => {
            for (var i = 0; i < doc.length; i++) {
              if (doc[i].id === key) {
                selectedBranchClient = doc[i];
              } else {
                if (doc[i].children) {
                  recursiveSearchBranchClient(doc[i].children, key);
                }
              }
            }
          };
          res2.data.children
            ? recursiveSearchBranchClient(
                res2.data.children,
                queryParams.company_id
              )
            : (selectedBranchClient = null);
          // res2.data.children
          //   ? setdefasset2(selectedBranchClient.key)
          //   : setdefasset2(null);
        } else {
          setdatalokasi([]);
          queryParams.company_id === undefined
            ? setloadinglokasi(true)
            : setloadinglokasi(false);
        }
        setdatarawloading2(false);
      });
  }, [
    isAllowedToGetLocations,
    queryParams.company_id,
    queryParams.location_id,
  ]);

  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      pathArr={pathArr}
      sidemenu={sidemenu}
      originPath={originPath}
      st={st}
    >
      <>
        <div className="h-20 w-full grid grid-cols-1 md:grid-cols-3 border-gray-400 md:border-t md:border-b p-4 bg-white mb-5">
          <div className="col-span-1 md:col-span-2 flex items-center mb-2 md:mb-0">
            <div className="font-semibold text-base w-auto">Requesters</div>
          </div>
          {
            // [117].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
            <div className=" col-span-1 md:col-span-1 flex md:justify-end items-center">
              <Link
                href={{
                  pathname: "/admin/requesters/create",
                }}
                legacyBehavior
              >
                <Button
                  /*onClick={() => { console.log(asalcompanyfilteract, company_id1, asalcompanyvalue); console.log(asallokasifilteract, location_id1, asallokasivalue) }}*/ size="large"
                  type="primary"
                  disabled={!isAllowedToAddRequester}
                >
                  Tambah
                </Button>
              </Link>
            </div>
          }
        </div>
        {
          // [119].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
          <div className="h-auto w-full grid grid-cols-1 md:grid-cols-5 mb-5 bg-white">
            <div className="md:col-span-5 col-span-1 flex flex-col py-3">
              <div className="flex mb-8">
                <div className=" w-10/12 mr-1 grid grid-cols-9">
                  {datarawloading ? null : (
                    <div className="col-span-3 mr-1">
                      <Input
                        defaultValue={queryParams.name}
                        // defaultValue={name1}
                        style={{ width: `100%`, marginRight: `0.5rem` }}
                        placeholder="Cari nama requester"
                        onChange={onChangeSearch}
                        allowClear
                        onKeyPress={onKeyPressHandler}
                      ></Input>
                    </div>
                  )}
                  {datarawloading ? null : (
                    <div className="col-span-2 mr-1">
                      <Select
                        defaultValue={
                          queryParams.company_id !== undefined
                            ? Number(queryParams.company_id)
                            : undefined
                        }
                        // defaultValue={
                        //   company_id1 === "" ? null : Number(company_id1)
                        // }
                        placeholder="Pilih asal perusahaan requester"
                        style={{ width: `100%`, marginRight: `0.5rem` }}
                        onChange={onChangeAsalCompany}
                        allowClear
                        disabled={!isAllowedToGetCompanyClientList}
                      >
                        {datacompany.map((doc, idx) => {
                          return (
                            <Select.Option key={doc.id} value={doc.id}>
                              {doc.name}
                            </Select.Option>
                          );
                        })}
                      </Select>
                      {/* <TreeSelect defaultValue={company_id1 === "null" || company_id1 === "" ? null : Number(defasset)} allowClear
                                                    dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                                                    treeData={datacompany}
                                                    placeholder="Cari asal perusahaan requester"
                                                    treeDefaultExpandAll
                                                    style={{ width: `100%`, marginRight: `0.5rem` }}
                                                    onChange={onChangeAsalCompany}
                                                /> */}
                    </div>
                  )}
                  {datarawloading2 ? null : (
                    <div className="col-span-2 mr-1">
                      <TreeSelect
                        defaultValue={queryParams.location_id}
                        allowClear
                        dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                        treeData={datalokasi}
                        placeholder="Cari asal lokasi requester"
                        treeDefaultExpandAll
                        style={{ width: `100%`, marginRight: `0.5rem` }}
                        onChange={onChangeAsalLokasi}
                        disabled={loadinglokasi || !isAllowedToGetLocations}
                        showSearch
                        treeNodeFilterProp="title"
                        filterTreeNode={(search, item) => {
                          /** `showSearch`, `filterTreeNode`, and `treeNodeFilterProp` */
                          /** @see https://stackoverflow.com/questions/58499570/search-ant-design-tree-select-by-title */
                          return (
                            item.title
                              .toLowerCase()
                              .indexOf(search.toLowerCase()) >= 0
                          );
                        }}
                      />
                    </div>
                  )}
                  {datarawloading ? null : (
                    <div className="col-span-2 mr-1">
                      <Select
                        defaultValue={
                          queryParams.is_enabled !== undefined
                            ? Boolean(queryParams.is_enabled)
                            : undefined
                        }
                        // defaultValue={
                        //   is_enabled1 === ""
                        //     ? null
                        //     : is_enabled1 === "true"
                        //     ? true
                        //     : false
                        // }
                        placeholder="Pilih status requester"
                        style={{ width: `100%`, marginRight: `0.5rem` }}
                        onChange={onChangeStatus}
                        allowClear
                      >
                        <Select.Option value={true}>Aktif</Select.Option>
                        <Select.Option value={false}>Non Aktif</Select.Option>
                      </Select>
                    </div>
                  )}
                </div>
                {datarawloading ? null : (
                  <div className="w-2/12">
                    <Button
                      disabled={!isAllowedToGetRequesterList}
                      type="primary"
                      style={{ width: `100%` }}
                      onClick={onFinalClick}
                    >
                      <SearchOutlined />
                    </Button>
                  </div>
                )}
              </div>
              <Table
                pagination={{
                  disabled: !isAllowedToGetRequesterList,
                  pageSize: queryParams.rows,
                  current: queryParams.page,
                  total: rawdata.total,
                  onChange: (page, pageSize) => {
                    setQueryParams({
                      page: page,
                      rows: pageSize,
                    });
                  },
                }}
                scroll={{ x: 200 }}
                dataSource={dataKK}
                columns={columnsDD}
                loading={praloading}
                rowKey={(record) => record.id}
                onRow={(record, rowIndex) => {
                  return {
                    onMouseOver: (event) => {
                      setrowstate(record.id);
                    },
                    onClick: (event) => {
                      {
                        // [107, 110, 111, 112, 132].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                        rt.push(`/admin/requesters/detail/${record.id}`);
                        // :
                        // null
                      }
                    },
                  };
                }}
                rowClassName={(record, idx) => {
                  return record.id === rowstate ? `cursor-pointer` : ``;
                }}
                // onRow={(record, rowIndex) => {
                //     return {
                //         onMouseOver: (event) => {
                //             var actionsCopy = actions
                //             actionsCopy[rowIndex] = true
                //             setActions(actionsCopy)
                //             setAction("block")
                //         },
                //         onMouseLeave: (event) => {
                //             var actionsCopy = actions
                //             actionsCopy[rowIndex] = false
                //             setActions(actionsCopy)
                //             setAction("hidden")
                //         }
                //     }
                // }}
              ></Table>
            </div>
          </div>
        }
      </>
    </Layout>
  );
}

export async function getServerSideProps({ req, res }) {
  var initProps = {};
  const reqBodyAccountList = {
    page: 1,
    rows: 50,
    order_by: "asc",
  };
  const reqBody = {
    page: 1,
    rows: 50,
    order_by: "asc",
  };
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

  // if (![119, 118, 117, 116, 115, 114, 133].every((curr) => dataProfile.data.registered_feature.includes(curr))) {
  //     res.writeHead(302, { Location: '/dashboard/admin' })
  //     res.end()
  // }

  // const resourcesLA = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRequesterList`, {
  //     method: `POST`,
  //     headers: {
  //         'Authorization': JSON.parse(initProps),
  //         'Content-Type': 'application/json'
  //     },
  //     body: JSON.stringify(reqBodyAccountList)
  // })
  // const resjsonLA = await resourcesLA.json()
  // const dataListRequester = resjsonLA

  // const resourcesGCL = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientCompanyList`, {
  //     method: `POST`,
  //     headers: {
  //         'Authorization': JSON.parse(initProps),
  //         'Content-Type': 'application/json'
  //     },
  //     body: JSON.stringify(reqBody)
  // })
  // const resjsonGCL = await resourcesGCL.json()
  // const dataCompanyList = resjsonGCL

  return {
    props: {
      initProps,
      dataProfile,
      // dataListRequester,
      // dataCompanyList,
      sidemenu: "62",
    },
  };
}

export default Requesters;
