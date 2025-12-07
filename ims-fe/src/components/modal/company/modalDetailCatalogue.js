import { Form, Input, Modal, Spin, Table, notification } from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { ATTENDANCE_CODE_ADD } from "lib/features";

import { EditCatalogueIconSvg, UsercircleIconSvg } from "../../icon";

const ModalDetailCatalogue = ({
  visible,
  record,
  onClose,
  initProps,
  handleCancel,
  handleShowModalCatalogue,
}) => {
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const [instanceForm] = Form.useForm();
  const handleEditCatalogue = () => {
    handleCancel();
    handleShowModalCatalogue();
  };
  return (
    <Modal
      open={visible}
      onCancel={handleCancel}
      className="modalCore"
      title={
        <div className={"flex flex-row gap-2.5 items-center"}>
          <div
            className={
              "w-[34px] h-[34px] bg-[#00589F0D] rounded-[5px] flex justify-center items-center "
            }
          >
            <UsercircleIconSvg size={24} />
          </div>
          <div className={"flex flex-col"}>
            <p className={"text-mono30 text-[16px]/6 font-inter font-bold"}>
              {record?.catalogue_name}
            </p>
            <p className={"text-[#808080] text-sm/6 font-inter font-semibold"}>
              SGE-001
            </p>
          </div>
        </div>
      }
      footer={null}
      width={600}
    >
      <div className="flex flex-col gap-4 ">
        <div className={"flex flex-row justify-between"}>
          <p className={"text-sm/6 font-inter font-semibold text-mono30"}>
            DESCRIPTION
          </p>
          <div
            onClick={() => handleEditCatalogue()}
            className={
              "hover:cursor-pointer w-7 h-7 flex justify-center items-center bg-[#F3F3F3] rounded-[4px]"
            }
          >
            <EditCatalogueIconSvg size={20} color={"#4D4D4D"} />
          </div>
        </div>
        <p class="list-disc space-y-2 text-[#4D4D4D] text-sm/6 font-inter font-normal leading-relaxed">
          {record?.catalogue_description}
        </p>

        <div
          className={
            "shadow-dekstopCard border border-[#E6E6E6] rounded-lg flex justify-between p-4"
          }
        >
          <p className={"text-mono30 text-lg/6 font-inter font-bold"}>
            Rp.{record?.price}
            <span className="text-[#CCCCCC] font-semibold">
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
          <div className={"bg-[#BF4A400D] py-0.5 px-2.5 rounded-[100px]"}>
            <p className={"text-xs/5 font-inter font-medium text-[#BF4A40]"}>
              {record?.cataloguepricingscheme?.name}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalDetailCatalogue;
