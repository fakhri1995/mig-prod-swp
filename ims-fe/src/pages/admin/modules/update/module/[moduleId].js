import { Button, Form, Input, notification } from "antd";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Sticky from "wil-react-sticky";

import { useAccessControl } from "contexts/access-control";

import { MODULES_GET, MODULE_UPDATE } from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Layout from "../../../../../components/layout-dashboard-management";
import st from "../../../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

const ModuleUpdate = ({ initProps, sidemenu, dataProfile, idmodule }) => {
  /**
   * Dependencies
   */
  const rt = useRouter();
  const { hasPermission } = useAccessControl();
  const isAllowedToGetModules = hasPermission(MODULES_GET);
  const isAllowedToUpdateModule = hasPermission(MODULE_UPDATE);

  //1. Init
  const { module } = rt.query;
  const [instanceForm] = Form.useForm();

  //useState
  //1. Basic
  const [patharr, setpatharr] = useState([]);
  const [datadisplay, setdatadisplay] = useState({
    id: "",
    key: "",
    name: "",
    status: "",
    company_id: "",
    description: "",
    feature: [],
  });
  //2. Create
  const [updatedata, setupdatedata] = useState({
    id: Number(idmodule),
    name: "",
    description: "",
  });
  const [loadingupdate, setloadingupdate] = useState(false);
  const [praloading, setpraloading] = useState(true);

  //handleCreate
  const handleUpdateModule = () => {
    setloadingupdate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateModule`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedata),
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          notification["success"]({
            message: "Modul berhasil diubah",
            duration: 3,
          });
          setTimeout(() => {
            setloadingupdate(false);
            rt.push(`/admin/modules?module=${module}&featuredisplay=1`);
          }, 500);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
          setloadingupdate(false);
        }
      });
  };

  //useEffect
  useEffect(() => {
    if (isAllowedToGetModules) {
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getModules`, {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      })
        .then((res) => res.json())
        .then((res2) => {
          const detaildata = res2.data.filter((flt) => {
            return flt.id === Number(idmodule);
          })[0];
          const temp = {
            id: detaildata.id,
            key: detaildata.key,
            name: detaildata.name,
            status: detaildata.status,
            company_id: detaildata.company_id,
            description: detaildata.description,
            feature: detaildata.feature,
          };
          setupdatedata({
            ...updatedata,
            name: detaildata.name,
            description: detaildata.description,
          });
          setdatadisplay(temp);
          setpraloading(false);
          var pathArr = rt.pathname.split("/").slice(1);
          pathArr.splice(2, 2);
          pathArr[pathArr.length - 1] = `Ubah Module - ${detaildata.name}`;
          setpatharr(pathArr);
        });
      return;
    }

    permissionWarningNotification("Mendapatkan", "Informasi Module ini");
    setpraloading(false);
  }, [isAllowedToGetModules]);

  return (
    <Layout
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={patharr}
      st={st}
    >
      <div
        className="w-full h-auto grid grid-cols-1 md:grid-cols-4"
        id="createAgentsWrapper"
      >
        <div className=" col-span-1 md:col-span-4">
          <Sticky containerSelectorFocus="#createAgentsWrapper">
            <div className=" col-span-4 flex justify-between p-2 pt-4 border-t-2 border-b-2 bg-white mb-8">
              <h1 className="font-semibold py-2">
                Ubah Module - {datadisplay.name}
              </h1>
              <div className="flex space-x-2">
                <Link href="/admin/modules" legacyBehavior>
                  <Button
                    type="default"
                    onClick={() => {
                      window.location.href = `/admin/modules?module=${module}&featuredisplay=1`;
                    }}
                  >
                    Batal
                  </Button>
                </Link>
                <Button
                  disabled={!isAllowedToGetModules || !isAllowedToUpdateModule}
                  type="primary"
                  loading={loadingupdate}
                  onClick={instanceForm.submit}
                >
                  Simpan
                </Button>
              </div>
            </div>
          </Sticky>
        </div>
        <div className="col-span-1 md:col-span-3 flex flex-col">
          <div className="shadow-lg flex flex-col rounded-md w-full h-auto p-4 mb-14">
            <div className="border-b border-black p-4 font-semibold mb-5">
              Ubah Module
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4">
              {praloading ? null : (
                <div className="p-3 col-span-1 md:col-span-3">
                  <Form
                    layout="vertical"
                    form={instanceForm}
                    initialValues={datadisplay}
                    className="createAgentsForm"
                    onFinish={handleUpdateModule}
                  >
                    <Form.Item
                      label="Nama Modul"
                      required
                      name="name"
                      rules={[
                        {
                          required: true,
                          message: "Nama Modul wajib diisi",
                        },
                      ]}
                    >
                      <Input
                        disabled={!isAllowedToGetModules}
                        defaultValue={
                          isAllowedToGetModules ? datadisplay.name : undefined
                        }
                        name={`name`}
                        onChange={(e) => {
                          setupdatedata({
                            ...updatedata,
                            name: e.target.value,
                          });
                        }}
                      />
                    </Form.Item>
                    <Form.Item
                      label="Deskripsi"
                      required
                      name="description"
                      rules={[
                        {
                          required: true,
                          message: "Deskripsi wajib diisi",
                        },
                      ]}
                    >
                      <Input.TextArea
                        rows={4}
                        disabled={!isAllowedToGetModules}
                        defaultValue={
                          isAllowedToGetModules
                            ? datadisplay.description
                            : undefined
                        }
                        name={`description`}
                        onChange={(e) => {
                          setupdatedata({
                            ...updatedata,
                            description: e.target.value,
                          });
                        }}
                      />
                    </Form.Item>
                  </Form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const idmodule = params.moduleId;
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
  const resources = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/detailProfile`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    }
  );
  const resjson = await resources.json();
  const dataProfile = resjson;

  // if (![179, 180, 181, 182].every((curr) => dataProfile.data.registered_feature.includes(curr))) {
  //     res.writeHead(302, { Location: '/dashboard/admin' })
  //     res.end()
  // }

  return {
    props: {
      initProps,
      dataProfile,
      sidemenu: "72",
      idmodule,
    },
  };
}

export default ModuleUpdate;
