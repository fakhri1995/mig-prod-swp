import {
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  LinkOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { Button, Dropdown } from "antd";
import { useRouter } from "next/router";
import React from "react";

import {
  ArchiveIconSvg,
  EditIconSvg,
  EditTablerIconSvg,
  EyeIconSvg,
} from "../../icon";

const RequestClientActionMenu = ({
  record,
  handleSeeDetails,
  handleArchive,
  isAllowUpdate,
  isAllowArchive,
  setRecordActive,
}) => {
  const rt = useRouter();

  const seeDetails = (record) => {
    rt.push(`/company/clientrequest/${record.id}`);
  };
  const editRequest = (record) => {
    rt.push(`/company/clientrequest/update/${record.id}`);
  };

  const itemsAction = [
    isAllowUpdate && {
      key: "edit-client-request",
      label: (
        <div
          onClick={(e) => {
            e.stopPropagation();
            editRequest(record);
          }}
          className="flex items-center gap-1.5 text-[#808080]"
        >
          <EditTablerIconSvg size={16} color={"#808080"} />
          <p className="text-sm/4 font-medium font-roboto">
            Edit Client Request
          </p>
        </div>
      ),
    },
    {
      key: "see-details",
      label: (
        <div
          onClick={(e) => {
            e.stopPropagation();
            seeDetails(record);
          }}
          className="flex items-center gap-1.5 text-[#808080]"
        >
          <EyeIconSvg size={16} color={"#808080"} />
          <p className="text-sm/4 font-medium font-roboto">See Details</p>
        </div>
      ),
    },
    isAllowArchive && {
      key: "archive",
      label: (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setRecordActive(record);
            handleArchive();
          }}
          className="flex items-center gap-1.5 text-[#00589F]"
        >
          <ArchiveIconSvg size={16} color={"#00589F"} />
          <p className="text-sm/4 font-medium font-roboto">Archive Service</p>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <Dropdown
      menu={{ items: itemsAction }}
      trigger={["click"]}
      placement="bottomRight"
      arrow
      dropdownRender={(menu) =>
        React.cloneElement(menu, {
          style: { minWidth: 180, boxSizing: "border-box" },
        })
      }
    >
      <Button
        type="text"
        icon={<EllipsisOutlined style={{ fontSize: 18 }} />}
        onClick={(e) => e.stopPropagation()}
      />
    </Dropdown>
  );
};

export default RequestClientActionMenu;
