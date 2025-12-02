import {
  DeleteOutlined,
  EditOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import { Tabs, notification } from "antd";
import { useRouter } from "next/router";
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useCallback } from "react";
import { useQuery } from "react-query";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import {
  EMPLOYEE_CONTRACT_ADD,
  EMPLOYEE_CONTRACT_DELETE,
  EMPLOYEE_CONTRACT_UPDATE,
  EMPLOYEE_DELETE,
  EMPLOYEE_GET,
  EMPLOYEE_INVENTORY_ADD,
  EMPLOYEE_INVENTORY_DELETE,
  EMPLOYEE_INVENTORY_UPDATE,
  EMPLOYEE_UPDATE,
} from "lib/features";

import { EmployeeService } from "../../../../apis/employee";
import ButtonSys from "../../../../components/button";
import { OneUserIconSvg, TrashIconSvg } from "../../../../components/icon";
import LayoutDashboard from "../../../../components/layout-dashboard-management";
import st from "../../../../components/layout-dashboard-management.module.css";
import { ModalHapus2 } from "../../../../components/modal/modalCustom";
import EmployeeContractDetail from "../../../../components/screen/employee/detail/contract";
import EmployeeInventoryDetail from "../../../../components/screen/employee/detail/inventory";
import EmployeeProfileDetail from "../../../../components/screen/employee/detail/profile";
import EmployeeProfileSummary from "../../../../components/screen/employee/detail/summary";
import {
  generateStaticAssetUrl,
  permissionWarningNotification,
} from "../../../../lib/helper";
import httpcookie from "cookie";

const EmployeeDetailIndex = ({
  initProps,
  dataProfile,
  sidemenu,
  employeeId,
  employeeName,
}) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetEmployee = hasPermission(EMPLOYEE_GET);
  const isAllowedToUpdateEmployee = hasPermission(EMPLOYEE_UPDATE);
  const isAllowedToAddEmployeeContract = hasPermission(EMPLOYEE_CONTRACT_ADD);
  const isAllowedToUpdateEmployeeContract = hasPermission(
    EMPLOYEE_CONTRACT_UPDATE
  );
  const isAllowedToDeleteEmployeeContract = hasPermission(
    EMPLOYEE_CONTRACT_DELETE
  );
  const isAllowedToAddEmployeeInventory = hasPermission(EMPLOYEE_INVENTORY_ADD);
  const isAllowedToUpdateEmployeeInventory = hasPermission(
    EMPLOYEE_INVENTORY_UPDATE
  );
  const isAllowedToDeleteEmployeeInventory = hasPermission(
    EMPLOYEE_INVENTORY_DELETE
  );

  //INIT
  const rt = useRouter();
  const { tab: tabId } = rt.query;

  // Breadcrumb url
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 2);
  pathTitleArr.splice(1, 2, "Daftar Karyawan", employeeName);

  // 1. STATE
  // 1.1. display
  const [currentTab, setCurrentTab] = useState(tabId || "1");
  // const [dataEmployee, setDataEmployee] = useState({
  //   id: 0,
  //   name: "",
  //   nip: "",
  //   nik: "",
  //   alias: "",
  //   phone_number: "",
  //   email_office: "",
  //   email_personal: "",
  //   domicile: "",
  //   birth_place: "",
  //   birth_date: "",
  //   gender: "",
  //   blood_type: "",
  //   marital_status: "",
  //   child_total: "",
  //   bio_mother_name: "",
  //   npwp: "",
  //   bpjs_kesehatan: "",
  //   bpjs_ketenagakerjaan: "",
  //   acc_number_bukopin: "",
  //   acc_number_another: "",
  //   is_posted: 0,
  //   contracts: [],
  //   inventories: [],
  //   id_card_photo: {},
  //   join_at: "",
  // });

  // 1.2. Delete
  const [modalInactivate, setModalInactivate] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // 1.3. Add Contract
  const [loadingAdd, setLoadingAdd] = useState(false);

  // 2. USE EFFECT
  // 2.1 Get employee detail
  const {
    data: dataEmployee,
    isLoading: loadingEmployee,
    refetch: refetchEmployee,
  } = useQuery(
    [EMPLOYEE_GET, employeeId],
    () =>
      EmployeeService.getEmployee(
        initProps,
        isAllowedToGetEmployee,
        employeeId
      ),
    {
      enabled: isAllowedToGetEmployee,
      select: (response) => response.data,
    }
  );

  // 3. Event
  const onAddContractButtonClicked = useCallback(() => {
    handleAddEmployeeContract();
  }, []);

  const onAddInventoryButtonClicked = useCallback(() => {
    handleAddEmployeeInventory();
  }, []);

  const handleAddEmployeeContract = () => {
    const payload = {
      employee_id: employeeId,
    };

    if (!isAllowedToAddEmployeeContract) {
      permissionWarningNotification("Menambah", "Kontrak Karyawan");
      return;
    }

    if (employeeId) {
      setLoadingAdd(true);
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addEmployeeContract`, {
        method: "POST",
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then((response) => response.json())
        .then((response2) => {
          if (response2.success) {
            rt.push(`${employeeId}/addContract?id=${response2.data?.id}`);
          } else {
            notification.error({
              message: `Gagal menambahkan kontrak karyawan. ${response2.message}`,
              duration: 3,
            });
          }
        })
        .catch((err) => {
          notification.error({
            message: `Gagal menambahkan kontrak karyawan. ${err.response}`,
            duration: 3,
          });
        })
        .finally(() => setLoadingAdd(false));
    }
  };

  const handleAddEmployeeInventory = () => {
    const payload = {
      employee_id: employeeId,
    };

    if (!isAllowedToAddEmployeeInventory) {
      permissionWarningNotification("Menambah", "Inventaris Karyawan");
      return;
    }

    if (employeeId) {
      setLoadingAdd(true);
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addEmployeeInventory`, {
        method: "POST",
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then((response) => response.json())
        .then((response2) => {
          if (response2.success) {
            rt.push(`${employeeId}/addInventory?id=${response2.data?.id}`);
          } else {
            notification.error({
              message: `Gagal menambahkan inventaris karyawan. ${response2.message}`,
              duration: 3,
            });
          }
        })
        .catch((err) => {
          notification.error({
            message: `Gagal menambahkan inventaris karyawan. ${err.response}`,
            duration: 3,
          });
        })
        .finally(() => setLoadingAdd(false));
    }
  };

  // Tab Button
  const tabButton = () => {
    let renderedButton = <></>;
    switch (currentTab) {
      case "1":
        renderedButton = (
          <ButtonSys
            type={"default"}
            onClick={() => rt.push(`${employeeId}/editProfile`)}
            disabled={!isAllowedToUpdateEmployee}
          >
            <div className="flex flex-row items-center space-x-2">
              <EditOutlined />
              <p>Edit Profil</p>
            </div>
          </ButtonSys>
        );
        break;
      case "2":
        renderedButton = (
          <ButtonSys
            type={"default"}
            onClick={onAddContractButtonClicked}
            disabled={!isAllowedToAddEmployeeContract}
          >
            <div className="flex flex-row items-center space-x-2">
              <PlusCircleOutlined />
              <p>Tambah Kontrak</p>
            </div>
          </ButtonSys>
        );
        break;
      case "3":
        renderedButton = (
          <ButtonSys
            type={"default"}
            onClick={onAddInventoryButtonClicked}
            disabled={!isAllowedToAddEmployeeInventory}
          >
            <div className="flex flex-row items-center space-x-2">
              <PlusCircleOutlined />
              <p>Tambah Inventaris</p>
            </div>
          </ButtonSys>
        );
    }
    return renderedButton;
  };

  return (
    <LayoutDashboard
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      tok={initProps}
      st={st}
      pathArr={pathArr}
      pathTitleArr={pathTitleArr}
    >
      <div className="grid grid-cols-1 ">
        <div className="flex flex-col md:flex-row gap-3 md:gap-5 w-full">
          {/* Left Column - ID Card Photo */}
          {dataEmployee?.id_card_photo ? (
            <img
              src={generateStaticAssetUrl(dataEmployee?.id_card_photo?.link)}
              alt={dataEmployee?.id_card_photo?.description}
              className="md:w-1/5 bg-cover object-cover rounded-md shadow-lg"
            />
          ) : (
            <div
              className="md:w-1/5 bg-white rounded-md shadow-lg flex flex-col items-center 
              justify-center space-y-2 p-4 "
            >
              <OneUserIconSvg size={160} color={"black"} strokeWidth={1} />
              <h4 className="mig-heading--4 text-center">
                {dataEmployee?.name || "-"}
              </h4>
            </div>
          )}

          {/* Right column */}
          <div className="md:flex md:flex-col md:w-4/5 gap-3 md:gap-5">
            {/* Employee Status */}
            <div
              className="shadow-lg rounded-md bg-white px-3 md:px-6 py-3 
              flex flex-row justify-between items-center"
            >
              <div className="flex flex-col space-x-0 space-y-2 justify-between ">
                <p className="mig-caption--medium text-mono80">
                  Status Karyawan
                </p>
                {Number(dataEmployee?.contracts[0]?.is_employee_active) ? (
                  <div className="flex flex-row space-x-2 items-center">
                    <div className="rounded-full w-4 h-4 bg-primary100"></div>
                    <h4 className="mig-heading--4">Aktif</h4>
                  </div>
                ) : (
                  <div className="flex flex-row space-x-2 items-center">
                    <div className="rounded-full w-4 h-4 bg-danger"></div>
                    <h4 className="mig-heading--4">Tidak Aktif</h4>
                  </div>
                )}
              </div>
              {Number(dataEmployee?.contracts[0]?.is_employee_active) ? (
                <ButtonSys
                  type={"default"}
                  color={"danger"}
                  onClick={() => setModalInactivate(true)}
                  disabled={!isAllowedToUpdateEmployeeContract}
                >
                  <div className="flex flex-row whitespace-nowrap">
                    <DeleteOutlined />
                    <p className="ml-2">Nonaktifkan Karyawan</p>
                  </div>
                </ButtonSys>
              ) : (
                <></>
              )}
            </div>

            {/* Profile summary */}
            <EmployeeProfileSummary dataEmployee={dataEmployee} />
          </div>
        </div>
        {/* Employee detail */}
        <div className="shadow-lg rounded-md bg-white md:p-4 mt-8 p-3">
          <Tabs
            defaultActiveKey="1"
            tabBarGutter={60}
            className="px-1"
            activeKey={currentTab}
            onTabClick={(key) => {
              setCurrentTab(key);
              rt.push(`${employeeId}?tab=${key}`, undefined, { shallow: true });
            }}
            tabBarExtraContent={tabButton()}
          >
            <Tabs.TabPane tab="Detail Profil" key="1">
              <EmployeeProfileDetail dataEmployee={dataEmployee} />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Kontrak Karyawan" key="2">
              <EmployeeContractDetail
                initProps={initProps}
                myEmployeeId={dataProfile?.data?.employee?.id}
                employeeId={employeeId}
                isAllowedToUpdateEmployeeContract={
                  isAllowedToUpdateEmployeeContract
                }
                isAllowedToDeleteEmployeeContract={
                  isAllowedToDeleteEmployeeContract
                }
                dataEmployee={dataEmployee}
              />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Inventaris & Piranti" key="3">
              <EmployeeInventoryDetail
                initProps={initProps}
                employeeId={employeeId}
                isAllowedToUpdateEmployeeInventory={
                  isAllowedToUpdateEmployeeInventory
                }
                isAllowedToDeleteEmployeeInventory={
                  isAllowedToDeleteEmployeeInventory
                }
                dataEmployee={dataEmployee}
              />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </div>

      {/* Modal Delete Employee */}
      <AccessControl hasPermission={EMPLOYEE_CONTRACT_UPDATE}>
        <ModalHapus2
          title={`Peringatan`}
          visible={modalInactivate}
          onvisible={setModalInactivate}
          onOk={() =>
            rt.push(
              `${employeeId}/editContract?id=${dataEmployee?.contracts[0]?.id}&prevpath=inactivate`
            )
          }
          onCancel={() => {
            setModalInactivate(false);
          }}
          loading={loadingDelete}
          okButtonText={"Ya, saya yakin"}
        >
          Apakah Anda yakin ingin menonaktifkan karyawan{" "}
          <strong>{dataEmployee?.name}</strong>?
        </ModalHapus2>
      </AccessControl>
    </LayoutDashboard>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const employeeId = params.employeeId;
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

  const resourcesGE = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/getEmployee?id=${employeeId}`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    }
  );
  const resjsonGE = await resourcesGE.json();
  const employeeName = resjsonGE?.data?.name || "-";

  return {
    props: {
      initProps,
      dataProfile,
      sidemenu: "employee-list",
      employeeId,
      employeeName,
    },
  };
}

export default EmployeeDetailIndex;
