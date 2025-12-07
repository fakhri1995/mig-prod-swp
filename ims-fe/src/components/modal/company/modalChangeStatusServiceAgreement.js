import { LoadingOutlined } from "@ant-design/icons";
import { Form, Input, Modal, Select, Spin, Table, notification } from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { PRICING_SCHEME_GET } from "lib/features";

import { CheckIconSvg } from "../../icon";

const ModalChangeStatusServiceAgreement = ({
  visible,
  handleCancel,
  dataPending,
  dataStatus,
  service_name,
  setDataStatus,
  idServiceAgreement,
  initProps,
}) => {
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const [instanceForm] = Form.useForm();
  const [dataPricingScheme, setDataPricingScheme] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const isAllowedToGetPricingScheme = hasPermission(PRICING_SCHEME_GET);

  const handleSubmit = () => {
    const payload = {
      // year: dataCompany.year,
      id: idServiceAgreement ?? null,
      status: dataPending.value,
    };
    setLoadingCreate(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/updateStatusServiceAgreement`,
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
          handleCancel();
          setDataStatus({
            id: dataPending?.value,
            name: dataPending?.children,
          });
          notification.success({
            message: `Status has successfully updated`,
            duration: 3,
            // onClose: () => {
            //   rt.push("/company/workdayschedule/");
            // },
          });
        } else {
          notification.error({
            message: `Update Status has failed. ${response2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        setLoadingCreate(false);
        notification.error({
          message: `Update Status has failed. ${err.response}`,
          duration: 3,
        });
      });
  };

  return (
    <Modal
      open={visible}
      onCancel={handleCancel}
      className="modalCore"
      title={"Update Status"}
      footer={null}
      width={482}
    >
      <div className="flex flex-col gap-4 ">
        <div className="space-y-4">
          <p className="">
            Anda telah melakukan perubahan pada SERVICE AGREEMENT{" "}
            <strong>{service_name}</strong>
            &nbsp;pada item berikut
          </p>
          <p className="font-bold">
            {`Status ${dataStatus?.name} → ${dataPending?.children}`}
          </p>

          <p>Apakah Anda yakin ingin menyimpan perubahan?</p>
        </div>
        {console.log("dataPending ", dataPending)}
        <button
          onClick={() => handleSubmit()}
          className={"w-full bg-primary100 py-2 px-4  rounded-[5px]"}
        >
          {loadingCreate ? (
            <LoadingOutlined style={{ color: "white" }} />
          ) : (
            <div className={"flex gap-1.5 justify-center items-center"}>
              <CheckIconSvg size={16} color={"white"} />
              <p className={"text-white font-roboto font-medium text-sm/4"}>
                Ya, Saya Yakin
              </p>
            </div>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ModalChangeStatusServiceAgreement;
