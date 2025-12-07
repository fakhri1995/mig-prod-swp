import { EllipsisOutlined } from "@ant-design/icons";
import { Button, Dropdown } from "antd";
import React from "react";

import { ArchiveIconSvg, EditTablerIconSvg, EyeIconSvg } from "../../icon";

const CatalogueActionMenu = ({
  record,
  handleArchive,
  setRecordActive,
  isAllowArchive,
  isAllowUpdate,
  setShowModalCatalogue,
}) => {
  const itemsAction = [
    isAllowUpdate && {
      key: "edit-service",
      label: (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setRecordActive(record);
            setShowModalCatalogue(true);
            //   rt.push(`/admin/employees/${record.id}?tab=2`);
          }}
          className="flex items-center gap-1.5 text-[#808080]"
        >
          <EditTablerIconSvg size={16} color={"#808080"} />
          <p className="text-sm/4 font-medium font-roboto">Edit Catalogue</p>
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
            //   rt.push(`/admin/employees/${record.id}?tab=2`);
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
          <p className="text-sm/4 font-medium font-roboto">Archive Catalogue</p>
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
          style: { minWidth: 190, boxSizing: "border-box" },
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

export default CatalogueActionMenu;
