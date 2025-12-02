import { Button, Table } from "antd";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useEffect } from "react";
import Sticky from "wil-react-sticky";

import { useAccessControl } from "contexts/access-control";

import { ROLES_GET, ROLE_ADD } from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Layout from "../../../components/layout-dashboard-management";
import st from "../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

function Roles({ initProps, dataProfile, dataRoles, sidemenu }) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  const isAllowedToGetRolesList = hasPermission(ROLES_GET);
  const isAllowedToAddRole = hasPermission(ROLE_ADD);

  useEffect(() => {
    if (!isAllowedToGetRolesList) {
      permissionWarningNotification("Mendapatkan", "Daftar Role");
    }
  }, [isAllowedToGetRolesList]);

  const rt = useRouter();
  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);
  const { originPath } = rt.query;

  // const [maindata, setmaindata] = useState(dataRoles.data)
  const [maindata, setmaindata] = useState([]);
  const columnsDD = [
    {
      title: "Nama Role",
      dataIndex: "name",
      key: "name",
      render(t, r, i) {
        return <div className="font-semibold">{r.name}</div>;
      },
      // render(text, record, index) {
      //     return {
      //         props: {
      //             style: { background: index % 2 == 1 ? '#f2f2f2' : '#fff' },
      //         },
      //         children:
      //             <div>
      //                 <Link href={{
      //                     pathname: `/admin/roles/${record.id}`,
      //                     query: {
      //                         originPath: 'Admin'
      //                     }
      //                 }}>
      //                     <a>
      //                         {record.name}
      //                     </a>
      //                 </Link>
      //                 <p style={{ fontSize: '13px' }}>
      //                     {record.description}
      //                 </p>
      //             </div>,

      //     };
      // },
      // sorter: (a, b) => a.user_id - b.user_id,
      // sortDirections: ['descend', 'ascend'],
    },
    {
      title: "Deskripsi",
      dataIndex: "description",
      key: "description",
      render(t, r, i) {
        return <div className="text-xs">{r.description}</div>;
      },
      // render(text, record, index) {
      //     return {
      //         props: {
      //             style: { background: index % 2 == 1 ? '#f2f2f2' : '#fff' },
      //         },
      //         children:
      //             <div>
      //                 <Link href={{
      //                     pathname: `/admin/roles/${record.id}`,
      //                     query: {
      //                         originPath: 'Admin'
      //                     }
      //                 }}>
      //                     <a>
      //                         {record.name}
      //                     </a>
      //                 </Link>
      //                 <p style={{ fontSize: '13px' }}>
      //                     {record.description}
      //                 </p>
      //             </div>,

      //     };
      // },
      // sorter: (a, b) => a.user_id - b.user_id,
      // sortDirections: ['descend', 'ascend'],
    },
    {
      title: "Jumlah Anggota",
      dataIndex: "users_count",
      key: "users_count",
      align: `center`,
      // render(text, record, index) {
      //     return {
      //         props: {
      //             style: { background: index % 2 == 1 ? '#f2f2f2' : '#fff' },
      //         },
      //         children:
      //             <>
      //                 {
      //                     loadingselectedrole[index] ?
      //                         <>
      //                             <Spin />
      //                         </>
      //                         :
      //                         <>
      //                             {
      //                                 [175].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
      //                                 <div className="text-center" /*onClick={() => { setselectedrolename(record.name); getRoleUsers(record.id, index) }}*/>
      //                                     {record.member} anggota
      //                                 </div>
      //                             }
      //                         </>
      //                 }
      //             </>
      //     };
      // },
      // render: agent => (

      //   ),
      // sorter: (a, b) => a.fullname.localeCompare(b.fullname),
      // sortDirections: ['descend', 'ascend'],
      // responsive: ['lg'],
    },
    // {
    //     title: '\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0\xa0',
    //     dataIndex: 'actionss',
    //     key: 'action',
    //     render: (text, record, index) => {
    //         return {
    //             props: {
    //                 style: { background: index % 2 == 1 ? '#f2f2f2' : '#fff' },
    //             },
    //             children:
    //                 <div className=" flex">
    //                     {
    //                         [174, 177].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
    //                         <Button onClick={() => { rt.push(`/admin/roles/${record.id}`) }} style={{ paddingTop: `0`, paddingBottom: `0.3rem`, marginRight: `1rem` }}>
    //                             <EditOutlined />
    //                         </Button>
    //                     }
    //                     {
    //                         [178].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
    //                         <Button danger onClick={() => { setmodaldelete(true); setdatadelete({ ...datadelete, id: record.id }); setcurrentdelete(record.name) }} loading={loadingdelete} style={{ paddingTop: `0`, paddingBottom: `0.3rem` }}>
    //                             <DeleteOutlined />
    //                         </Button>
    //                     }
    //                 </div>
    //         }
    //     }
    // }
  ];

  const [modalviewagents, setmodalviewagents] = useState(false);
  const [selectedrole, setselectedrole] = useState([]);
  const [selectedrolename, setselectedrolename] = useState();
  var ln = [];
  for (var i = 0; i < maindata.length; i++) {
    ln.push(false);
  }
  const [loadingselectedrole, setloadingselectedrole] = useState(ln);
  const [loadingtable, setloadingtable] = useState(true);
  const [rowstate, setrowstate] = useState(0);

  const [datadelete, setdatadelete] = useState({
    id: 0,
  });
  const [currentdelete, setcurrentdelete] = useState("");
  const [modaldelete, setmodaldelete] = useState(false);
  const [loadingdelete, setloadingdelete] = useState(false);

  const getRoleUsers = (id, index) => {
    var temp = loadingselectedrole;
    temp[index] = true;
    setloadingselectedrole(temp);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRoleUsers?id=${id}`, {
      method: "GET",
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setselectedrole(res2.data);
        return res2;
      })
      .then((res3) => {
        var temp = loadingselectedrole;
        temp[index] = false;
        setloadingselectedrole(temp);
        setmodalviewagents(true);
      });
  };

  // const handleDeleteRoles = () => {
  //   setloadingdelete(true);
  //   fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/deleteRole`, {
  //     method: "DELETE",
  //     headers: {
  //       Authorization: JSON.parse(initProps),
  //       "Content-Type": "application/json",
  //     },
  //     body: JSON.stringify(datadelete),
  //   })
  //     .then((res) => res.json())
  //     .then((res2) => {
  //       if (res2.success) {
  //         notification["success"]({
  //           message: res2.message,
  //           duration: 3,
  //         });
  //         setTimeout(() => {
  //           setloadingdelete(false);
  //           rt.push(`/admin/roles`);
  //         }, 300);
  //       } else if (!res2.success) {
  //         notification["error"]({
  //           message: res2.message.errorInfo.status_detail,
  //           duration: 3,
  //         });
  //         setloadingdelete(false);
  //       }
  //     });
  // };
  useEffect(() => {
    if (isAllowedToGetRolesList) {
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRoles`, {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      })
        .then((res) => res.json())
        .then((res2) => {
          setmaindata(res2.data);
          setloadingtable(false);
        });
      return;
    }

    setloadingtable(false);
  }, [isAllowedToGetRolesList]);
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
        <div
          className="w-full h-auto grid grid-cols-1 md:grid-cols-4"
          id="formAgentsWrapper"
        >
          <div className=" col-span-1 md:col-span-4">
            <Sticky containerSelectorFocus="#formAgentsWrapper">
              <div className="flex justify-between p-4 border-gray-400 border-t border-b bg-white mb-8">
                <h1 className="font-semibold text-base w-auto pt-2">Roles</h1>
                {
                  // [176].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
                  <div className="flex space-x-2">
                    <Link href="/admin/roles/create" legacyBehavior>
                      <Button
                        type="primary"
                        size="large"
                        disabled={!isAllowedToAddRole}
                      >
                        Tambah
                      </Button>
                    </Link>
                  </div>
                }
              </div>
            </Sticky>
          </div>
          {
            // [173].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
            <div className=" col-span-1 md:col-span-4 flex flex-col">
              <div className="col-span-3 flex flex-col space-y-3">
                <Table
                  loading={loadingtable}
                  scroll={{ x: 400 }}
                  pagination={{ pageSize: 5 }}
                  dataSource={maindata}
                  columns={columnsDD}
                  onRow={(record, rowIndex) => {
                    return {
                      onMouseOver: (event) => {
                        setrowstate(record.id);
                      },
                      onClick: (event) => {
                        {
                          // [174, 177].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                          rt.push(`/admin/roles/detail/${record.id}`);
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
                  // return {
                  //     onMouseOver: (event) => {
                  //         var actionsCopy = actions
                  //         actionsCopy[rowIndex] = true
                  //         setActions(actionsCopy)
                  //         setAction("block")
                  //         // console.log("row: " + actions[rowIndex] + " " + rowIndex)
                  //     },
                  //     onMouseLeave: (event) => {
                  //         var actionsCopy = actions
                  //         actionsCopy[rowIndex] = false
                  //         setActions(actionsCopy)
                  //         setAction("hidden")
                  //         // console.log("row leave: " + actions[rowIndex] + " " + rowIndex)
                  //     }
                  // }
                  // }}
                ></Table>
              </div>
            </div>
          }
        </div>
      </>
      {/* <Modal
                title={`Konfirmasi Hapus Role`}
                visible={modaldelete}
                onCancel={() => { setmodaldelete(false) }}
                onOk={handleDeleteRoles}
                okButtonProps={{ disabled: loadingdelete }}
                style={{ top: `3rem` }}
                width={500}
                destroyOnClose={true}
            >
                <h1>Yakin ingin hapus role {currentdelete.name} ini?</h1>
            </Modal>
            <Modal
                title={`${selectedrolename} (${selectedrole.length})`}
                visible={modalviewagents}
                onCancel={() => { setmodalviewagents(false) }}
                style={{ top: `3rem` }}
                width={500}
                footer={null}
                destroyOnClose={true}
            >
                <h1 className="font-semibold mb-2 md:mb-5">Role {selectedrolename}</h1>
                {
                    selectedrole.map((doc, idx) => {
                        return (
                            <h1 className="mb-3 text-xs">- {doc}</h1>
                        )
                    })
                }
            </Modal> */}
    </Layout>
  );
}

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

  // if (![173, 174, 175, 176, 177, 178].every((curr) => dataProfile.data.registered_feature.includes(curr))) {
  //     res.writeHead(302, { Location: '/dashboard/admin' })
  //     res.end()
  // }

  // const resourcesGR = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRoles`, {
  //     method: `GET`,
  //     headers: {
  //         'Authorization': JSON.parse(initProps)
  //     }
  // })
  // const resjsonGR = await resourcesGR.json()
  // const dataRoles = resjsonGR

  return {
    props: {
      initProps,
      dataProfile,
      // dataRoles,
      sidemenu: "71",
    },
  };
}

export default Roles;
