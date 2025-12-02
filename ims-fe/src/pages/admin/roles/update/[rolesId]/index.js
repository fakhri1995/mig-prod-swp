import { Button, Checkbox, Empty, Form, Input, Tabs, notification } from "antd";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useEffect } from "react";
import Sticky from "wil-react-sticky";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import { MODULES_GET, ROLE_GET, ROLE_UPDATE } from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Layout from "../../../../../components/layout-dashboard-management";
import st from "../../../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

function RolesUpdate({
  initProps,
  dataProfile,
  sidemenu,
  dataRolesDetail,
  dataListModules,
  idrole,
}) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetRole = hasPermission(ROLE_GET);
  const isAllowedToUpdateRole = hasPermission(ROLE_UPDATE);
  const isAllowedToGetModulesList = hasPermission(MODULES_GET);

  const rt = useRouter();
  const tok = initProps;

  const { TextArea } = Input;
  const { TabPane } = Tabs;
  const [instanceForm] = Form.useForm();
  const [praloading1, setpraloading1] = useState(true);
  const [praloading2, setpraloading2] = useState(true);
  const [patharr, setpatharr] = useState([]);
  const [loadingupdate, setloadingupdate] = useState(false);
  // const [loadingdelete, setloadingdelete] = useState(false);
  // const [modaldelete, setmodaldelete] = useState(false);
  // const featureMap = dataRolesDetail.data.role_features.map((doc, idx) => {
  //     return (doc.feature_id)
  // })

  //----------CreateGroup-------------
  // const [editroles, setEditroles] = useState({
  //     id: dataRolesDetail.data.role_detail.id,
  //     name: dataRolesDetail.data.role_detail.name,
  //     description: dataRolesDetail.data.role_detail.description,
  //     feature_ids: featureMap
  // })
  const [editroles, setEditroles] = useState({
    id: "",
    name: "",
    description: "",
    feature_ids: [],
  });
  const [modules, setmodules] = useState([
    {
      id: "",
      key: "",
      name: "",
      status: "",
      company_id: 0,
      description: "",
      feature: [
        {
          id: "",
          key: "",
          name: "",
        },
      ],
    },
  ]);
  const onChangeEditRoles = (e) => {
    var val = e.target.value;
    setEditroles({
      ...editroles,
      [e.target.name]: val,
    });
  };
  const onChangeUpdateCheckbox = (e, id) => {
    if (e.target.checked) {
      const temp = editroles.feature_ids;
      temp.push(id);
      setEditroles({
        ...editroles,
        feature_ids: temp,
      });
    } else {
      var temp = editroles.feature_ids;
      var idx = temp.indexOf(id);
      temp.splice(idx, 1);
      setEditroles({
        ...editroles,
        feature_ids: temp,
      });
    }
  };
  const handleUpdateRoles = () => {
    setloadingupdate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateRole`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editroles),
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          notification["success"]({
            message: "Role berhasil diubah",
            duration: 3,
          });
          setEditroles({
            id: 0,
            name: "",
            description: "",
            feature_ids: [],
          });
          setTimeout(() => {
            setloadingupdate(false);
            rt.push(`/admin/roles/detail/${idrole}`);
          }, 300);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message.errorInfo.status_detail,
            duration: 3,
          });
          setloadingupdate(false);
        }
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
  //     body: JSON.stringify({
  //       id: editroles.id,
  //     }),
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

  //useEffect
  useEffect(() => {
    if (isAllowedToGetRole) {
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRole?id=${idrole}`, {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      })
        .then((res) => res.json())
        .then((res2) => {
          var temp = {
            id: res2.data.id,
            name: res2.data.name,
            description: res2.data.description,
            feature_ids:
              res2.data.features.length === 0
                ? []
                : res2.data.features.map((doc) => doc.id),
          };
          setEditroles(temp);
          var pathArr = rt.pathname.split("/").slice(1);
          pathArr.splice(2, 1);
          pathArr[pathArr.length - 1] = `Update Role - ` + res2.data.name;
          setpatharr(pathArr);
          setpraloading1(false);
        });
      return;
    }

    permissionWarningNotification("Mendapatkan", "Informasi Detail Role");
    setpraloading1(false);
  }, [isAllowedToGetRole]);

  useEffect(() => {
    if (isAllowedToGetModulesList) {
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getModules`, {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      })
        .then((res) => res.json())
        .then((res2) => {
          setmodules(res2.data);
          setpraloading2(false);
        });

      return;
    }

    permissionWarningNotification("Mendapatkan", "Daftar Module");
    setpraloading2(false);
  }, [isAllowedToGetModulesList]);
  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      pathArr={patharr}
      sidemenu={sidemenu}
      st={st}
    >
      <>
        <div
          className="w-full h-auto grid grid-cols-1 md:grid-cols-4"
          id="formAgentsWrapper"
        >
          <div className="col-span-1 md:col-span-4">
            <Sticky containerSelectorFocus="#formAgentsWrapper">
              <div className="flex justify-between p-4 border-gray-400 border-t border-b bg-white mb-8">
                <h1 className="font-semibold text-base w-auto ">Edit Role</h1>
                <div className="flex space-x-2">
                  {/* {
                                        [178].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
                                        <Button type="default" size="middle" onClick={() => { setmodaldelete(true) }} loading={loadingdelete} danger>Delete</Button>
                                    } */}
                  <Link href={`/admin/roles/detail/${idrole}`} legacyBehavior>
                    <Button type="default" size="middle">
                      Batal
                    </Button>
                  </Link>
                  {
                    // [177].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
                    <Button
                      type="primary"
                      size="middle"
                      disabled={!isAllowedToGetRole || !isAllowedToUpdateRole}
                      onClick={instanceForm.submit}
                      loading={loadingupdate}
                    >
                      Simpan
                    </Button>
                  }
                </div>
              </div>
            </Sticky>
          </div>
          <div className=" col-span-1 md:col-span-3 flex flex-col">
            {praloading1 ? null : (
              <Form
                layout="vertical"
                style={{ display: "contents" }}
                form={instanceForm}
                onFinish={handleUpdateRoles}
                initialValues={editroles}
              >
                <div className="pb-4 md:mb-0 ">
                  <Form.Item
                    name="name"
                    style={{ marginRight: `1rem` }}
                    label="Nama Role"
                    rules={[
                      {
                        required: true,
                        message: "Nama Role wajib diisi",
                      },
                    ]}
                  >
                    {
                      // [177].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                      <Input
                        placeholder="Role Name"
                        disabled={!isAllowedToGetRole}
                        name={`name`}
                        onChange={onChangeEditRoles}
                        defaultValue={editroles.name}
                      ></Input>
                      // :
                      // <div className="col-span-1 flex flex-col mb-5">
                      //     <h1 className="font-semibold text-sm">Role Name:</h1>
                      //     <h1 className="text-sm font-normal text-black">{editroles.name}</h1>
                      // </div>
                    }
                  </Form.Item>
                </div>

                <div className="pb-4 md:mb-0">
                  <Form.Item
                    name="description"
                    style={{ marginRight: `1rem` }}
                    label="Deskripsi"
                    rules={[
                      {
                        required: true,
                        message: "Deskripsi wajib diisi",
                      },
                    ]}
                  >
                    {
                      // [177].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                      <TextArea
                        placeholder="Description"
                        disabled={!isAllowedToGetRole}
                        rows={2}
                        name={`description`}
                        defaultValue={editroles.description}
                        onChange={onChangeEditRoles}
                      />
                      // :
                      // <div className="col-span-1 flex flex-col mb-5">
                      //     <h1 className="font-semibold text-sm">Description:</h1>
                      //     <h1 className="text-sm font-normal text-black">{editroles.description}</h1>
                      // </div>
                    }
                  </Form.Item>
                </div>
              </Form>
            )}

            {/* </div> */}
            {/* <Divider style={{ borderTop: '1px solid rgba(0, 0, 0, 0.2)' }} /> */}
            <hr />

            <AccessControl hasPermission={ROLE_GET}>
              {praloading2 ? null : (
                <>
                  {
                    // [177].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                    <>
                      <h1 className="font-semibold text-base w-auto p-2">
                        Permissions
                      </h1>
                      <Tabs defaultActiveKey="1" tabPosition="left">
                        {modules.map((doc, idx) => {
                          return (
                            <TabPane tab={doc.name} key={idx + 1}>
                              <div className=" overflow-y-auto h-80 mb-5">
                                {doc?.features !== null ? (
                                  <>
                                    {doc?.features?.map((doc, idx) => {
                                      const checkedStatus =
                                        editroles.feature_ids.includes(doc.id);
                                      return (
                                        <div
                                          key={idx}
                                          className="flex items-center hover:bg-gray-300 p-3"
                                        >
                                          <Checkbox
                                            style={{ marginRight: `1rem` }}
                                            onChange={(e) => {
                                              onChangeUpdateCheckbox(e, doc.id);
                                            }}
                                            defaultChecked={checkedStatus}
                                          />{" "}
                                          {doc.name}
                                        </div>
                                      );
                                    })}
                                  </>
                                ) : (
                                  <>
                                    <Empty
                                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    ></Empty>
                                  </>
                                )}
                              </div>
                            </TabPane>
                          );
                        })}
                      </Tabs>
                    </>
                    // :
                    // <>
                    //     <h1 className="font-semibold text-base w-auto p-2">Permissions</h1>
                    //     <Tabs defaultActiveKey="1" tabPosition="left">
                    //         {
                    //             modules.map((doc, idx) => {
                    //                 return (
                    //                     <TabPane tab={doc.name} key={idx + 1}>
                    //                         <div className=" overflow-y-auto h-80 mb-5">
                    //                             {
                    //                                 doc.feature !== null ?
                    //                                     <>
                    //                                         {
                    //                                             doc.feature.map((doc, idx) => {
                    //                                                 const checkedStatus = editroles.feature_ids.includes(doc.id)
                    //                                                 return (
                    //                                                     <div key={idx} className="flex items-center hover:bg-gray-300 p-3">
                    //                                                         <Checkbox disabled style={{ marginRight: `1rem` }} onChange={(e) => { onChangeUpdateCheckbox(e, doc.id) }} defaultChecked={checkedStatus} /> {doc.name}
                    //                                                     </div>
                    //                                                 )
                    //                                             })
                    //                                         }
                    //                                     </>
                    //                                     :
                    //                                     <>
                    //                                         <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}></Empty>
                    //                                     </>
                    //                             }
                    //                         </div>
                    //                     </TabPane>
                    //                 )
                    //             })
                    //         }
                    //     </Tabs>
                    // </>
                  }
                </>
              )}
            </AccessControl>

            {/* <Tabs defaultActiveKey="1" tabPosition={'left'} style={{}}>
                                <TabPane tab={`Ticket`} key={1} >
                                    <Tree
                                        checkStrictly={true}
                                        checkable
                                        defaultExpandedKeys={['0-0-0', '0-0-1']}
                                        defaultSelectedKeys={['0-0-0', '0-0-1']}
                                        defaultCheckedKeys={['0-0-0', '0-0-1']}
                                        onSelect={onSelect}
                                        onCheck={onCheck}
                                        treeData={treeData}
                                    />
                                </TabPane>
                                <TabPane tab={`Problems`} key={2} >
                                    Content of tab 2
                                </TabPane>
                                <TabPane tab={`Changes`} key={3} >
                                    Content of tab 3
                                </TabPane>
                            </Tabs> */}
            {/* </div> */}
          </div>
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
                        <h1>Yakin ingin hapus module {editroles.name} ini?</h1>
                    </Modal> */}
        </div>
      </>
    </Layout>
  );
}

export async function getServerSideProps({ req, res, params }) {
  const idrole = params.rolesId;
  const data = [
    {
      key: 1,
      name: "Account Admin",
      description: "Admin Tamvan",
      agent: "4 Agents",
      actionss: "clone",
    },
    {
      key: 2,
      name: "Admin",
      description: "Saya Tamvan",
      agent: "No Agents",
      actionss: "clone",
    },
    {
      key: 3,
      name: "SD Supervisor",
      description: "Saya Tamvan Sekali",
      agent: "No Agents",
      actionss: "clone",
    },
  ];
  var dataDetailRole;
  for (let index = 0; index < data.length; index++) {
    if (data[index].key == idrole) {
      dataDetailRole = data[index];
      break;
    } else {
      dataDetailRole = "gagal";
    }
  }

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

  // if (![174, 177].every((curr) => dataProfile.data.registered_feature.includes(curr))) {
  //     res.writeHead(302, { Location: '/dashboard/admin' })
  //     res.end()
  // }

  // const resourcesGR = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getRole?id=${idrole}`, {
  //     method: `GET`,
  //     headers: {
  //         'Authorization': JSON.parse(initProps)
  //     }
  // })
  // const resjsonGR = await resourcesGR.json()
  // const dataRolesDetail = resjsonGR

  // const resourcesGM = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getModules`, {
  //     method: `POST`,
  //     headers: {
  //         'Authorization': JSON.parse(initProps)
  //     }
  // })
  // const resjsonGM = await resourcesGM.json()
  // const dataListModules = resjsonGM

  return {
    props: {
      initProps,
      dataProfile,
      // dataRolesDetail,
      // dataListModules,
      idrole,
      sidemenu: "71",
    },
  };
}

export default RolesUpdate;
