import { RightOutlined } from "@ant-design/icons";
import { Collapse, Tabs, notification } from "antd";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { useEffect } from "react";
import { useQuery } from "react-query";

import Layout from "components/layout-dashboard-management";
import st from "components/layout-dashboard-management.module.css";
import ContractActionSection from "components/screen/contract/detail/ContractActionSection";
import ContractActivitySection from "components/screen/contract/detail/ContractActivitySection";
import ContractInfoSection from "components/screen/contract/detail/ContractInfoSection";
import ContractNotesSection from "components/screen/contract/detail/ContractNotesSection";
import ContractServiceSection from "components/screen/contract/detail/ContractServiceSection";

import { useAccessControl } from "contexts/access-control";

import {
  CONTRACT_GET,
  CONTRACT_HISTORIES_GET,
  CONTRACT_HISTORY_GET,
} from "lib/features";

import { ContractService } from "apis/contract";

import ContractAddendumSection, {
  getContractVersionLabel,
} from "../../../../components/screen/contract/detail/ContractAddendumSection";
import { permissionWarningNotification } from "../../../../lib/helper";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart,
  LineElement,
  LinearScale,
  PointElement,
} from "chart.js";
import httpcookie from "cookie";

Chart.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  PointElement
);

const ContractDetailIndex = ({
  dataProfile,
  sidemenu,
  initProps,
  contractId,
}) => {
  // 1. Init
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetContract = hasPermission(CONTRACT_GET);

  const isAllowedToGetContractHistories = hasPermission(CONTRACT_HISTORIES_GET);
  const isAllowedToGetContractHistory = hasPermission(CONTRACT_HISTORY_GET);

  const rt = useRouter();
  // Breadcrumb url
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pathTitleArr = [...pathArr];
  pathTitleArr.splice(1, 1);
  pathTitleArr.splice(1, 2, "Kontrak", "Detail Kontrak");

  // 2. useState
  const [refresh, setRefresh] = useState(-1);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 1024);
  const [currentHistoryId, setCurrentHistoryId] = useState(0);
  const [dataDisplayedContract, setDataDisplayedContract] = useState({});
  const [loadingContractHistory, setLoadingContractHistory] = useState(false);
  const [isAddendum, setIsAddendum] = useState(false);
  const [currentRowKey, setCurrentRowKey] = useState(1);

  // 3. Use Effect & Use Query
  // Responsive view for action button section
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1024); // Set smaller page size for smaller devices
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Get contract detail
  const { data: dataContract, isLoading: loadingDataContract } = useQuery(
    [CONTRACT_GET, contractId, refresh],
    () =>
      ContractService.getContract(
        initProps,
        isAllowedToGetContract,
        contractId
      ),
    {
      enabled: isAllowedToGetContract,
      refetchOnMount: true,
      select: (response) => response.data,
    }
  );

  useEffect(() => {
    if (dataContract?.id && !loadingDataContract) {
      setCurrentHistoryId(dataContract?.contract_history_id_active);
      setDataDisplayedContract(dataContract);
      setCurrentRowKey(1);
      setIsAddendum(false);
    }
  }, [
    dataContract?.id,
    loadingDataContract,
    refresh,
    dataContract?.contract_history_id_active,
  ]);

  // Get selected contract version
  useEffect(() => {
    if (!isAllowedToGetContractHistory) {
      permissionWarningNotification("Mendapatkan", "Detail Contract History");
      return;
    }

    if (currentHistoryId) {
      setLoadingContractHistory(true);
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getContractHistory?contract_id=${contractId}&history_id=${currentHistoryId}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
          },
        }
      )
        .then((res) => res.json())
        .then((response) => {
          if (response.success) {
            setDataDisplayedContract(response.data);
          } else {
            notification.error({
              message: response.message,
              duration: 3,
            });
          }
        })
        .catch((err) => {
          notification.error({
            message: `Gagal mendapatkan contract history. ${err.response}`,
            duration: 3,
          });
        })
        .finally(() => setLoadingContractHistory(false));
    }
  }, [isAllowedToGetContractHistory, currentHistoryId]);

  // console.log({ currentHistoryId });
  // console.log("id di detail contract", currentHistoryId);
  return (
    <Layout
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      st={st}
      pathArr={pathArr}
      pathTitleArr={pathTitleArr}
    >
      <div
        className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 px-6 md:px-0 "
        id="mainWrapper"
      >
        {/* Action Buttons */}
        {isMobileView ? (
          <Collapse
            className="md:col-span-12 shadow-md rounded-md bg-white py-3 px-2"
            bordered={false}
            ghost={true}
            expandIconPosition="right"
            expandIcon={({ isActive }) => (
              <RightOutlined rotate={isActive ? 90 : 0} />
            )}
          >
            <Collapse.Panel
              header={
                <p className="mig-caption--bold">Menu Lainnya Detail Kontrak</p>
              }
            >
              <section className="grid grid-cols-1 gap-2">
                <ContractActionSection
                  contractId={contractId}
                  contractHistoryId={dataContract?.contract_history_id_active}
                  invoiceTemplate={dataContract?.invoice_template}
                  contractEndDate={dataContract?.end_date}
                />
              </section>
            </Collapse.Panel>
          </Collapse>
        ) : (
          <section className="md:col-span-12 grid grid-cols-2 gap-4 lg:gap-6 shadow-md rounded-md bg-white p-4 lg:p-6">
            <ContractActionSection
              contractId={contractId}
              contractHistoryId={dataContract?.contract_history_id_active}
              invoiceTemplate={dataContract?.invoice_template}
              contractEndDate={dataContract?.end_date}
            />
          </section>
        )}

        {/* Catatan & Aktivitas */}
        <section className="md:col-span-6 lg:col-span-4 h-max order-last md:order-none">
          <ContractAddendumSection
            setCurrentVersion={setCurrentHistoryId}
            isAllowedToGetContractHistories={isAllowedToGetContractHistories}
            contractId={contractId}
            initProps={initProps}
            refresh={refresh}
            setIsAddendum={setIsAddendum}
            currentKey={currentRowKey}
            setCurrentKey={setCurrentRowKey}
          />

          <Tabs
            defaultActiveKey={1}
            className="tabResponsive shadow-md rounded-md bg-white p-6"
          >
            <Tabs.TabPane tab="Catatan" key={1}>
              <ContractNotesSection
                initProps={initProps}
                contractId={contractId}
              />
            </Tabs.TabPane>

            <Tabs.TabPane tab="Aktivitas" key={2}>
              <ContractActivitySection
                initProps={initProps}
                contractId={contractId}
              />
            </Tabs.TabPane>
          </Tabs>
        </section>

        {/* Detail Kontrak & Daftar Service */}
        <div className="md:col-span-6  lg:col-span-8 ">
          <ContractInfoSection
            initProps={initProps}
            contractId={contractId}
            contractHistoryId={currentHistoryId}
            dataContract={dataDisplayedContract}
            loadingDataContract={loadingContractHistory}
            isAddendum={isAddendum}
            setRefresh={setRefresh}
            versionLabel={getContractVersionLabel(
              currentRowKey == 1 ? "main" : dataDisplayedContract?.category,
              currentRowKey - 2
            )}
          />

          <ContractServiceSection
            dataServices={dataDisplayedContract?.services}
            loading={loadingContractHistory}
          />
        </div>
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const contractId = params.contractId;
  let initProps = {};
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
      method: "GET",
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
      sidemenu: "contract-list",
      contractId,
    },
  };
}

export default ContractDetailIndex;
