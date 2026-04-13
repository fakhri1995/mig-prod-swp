import {
  DownloadOutlined,
  LoadingOutlined,
  RightOutlined,
  SearchOutlined,
  SortAscendingOutlined,
} from "@ant-design/icons";
import { PDFDownloadLink } from "@react-pdf/renderer";
import {
  Button,
  Checkbox,
  Collapse,
  DatePicker,
  Form,
  Input,
  Select,
  Spin,
  Table,
  Tabs,
  Tag,
} from "antd";
import type { AxiosError } from "axios";
import { AxiosResponse } from "axios";
import moment from "moment";
import type { Moment } from "moment";
import { FC, useCallback, useEffect, useState } from "react";
import { useQuery } from "react-query";

import ButtonSys from "components/button";
import DrawerCore from "components/drawer/drawerCore";
import { AccessControl } from "components/features/AccessControl";
import ModalCore from "components/modal/modalCore";

import { useAccessControl } from "contexts/access-control";

import { useAxiosClient } from "hooks/use-axios-client";
import { useDebounce } from "hooks/use-debounce-value";

import {
  AGENTS_GET,
  COMPANY_CLIENTS_GET,
  SCHEDULE_EXPORT,
  TIME_SHEET_GET,
} from "lib/features";
import {
  downloadFile,
  generateStaticAssetUrl,
  notificationError,
  notificationSuccess,
} from "lib/helper";

import {
  AttendanceExportExcelDataResult,
  AttendanceExportPdfDataResult,
  AttendanceFormAktivitasService,
  AttendanceFormAktivitasServiceQueryKeys,
  AttendanceService,
} from "apis/attendance";
import {
  CompanyService,
  CompanyServiceQueryKeys,
  GetCompanyClientListData,
} from "apis/company";
import {
  AgentService,
  IGetAgentsPaginateParams,
  IGetAgentsPaginateSucceedResponse,
} from "apis/user";

import {
  DownloadIcon2Svg,
  InfoCircleIconSvg,
  UsercircleIconSvg,
  XIconSvg,
} from "../../../icon";
import ExportActivityTemplate from "../ExportActivityTemplate";

const { RangePicker } = DatePicker;

/**
 * Component EksporShiftDrawer's props.
 */
export interface IEksporShiftDrawer {
  visible: boolean;
  token?: string;
  onClose: () => void;
  companyList: GetCompanyClientListData[];
  companyId: number;
}

/**
 * Component EksporShiftDrawer
 */
export const EksporShiftDrawer: FC<IEksporShiftDrawer> = ({
  visible,
  onClose,
  token,
  companyList,
  companyId,
}) => {
  const [form] = Form.useForm();
  const [formPdf] = Form.useForm();
  const axiosClient = useAxiosClient();
  const [dataFormAktifitas, setDataFormAktifitas] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue);
  const [namaSelected, setNamaSelected] = useState([]);
  const [namaTempSelected, setNamaTempSelected] = useState([]);
  const [namaSupervisor, setNamaSupervisor] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const { hasPermission } = useAccessControl();
  const isAllowedToExportActivity = hasPermission(SCHEDULE_EXPORT);
  const isAllowedToGetAgents = hasPermission(AGENTS_GET);
  const isAllowedToGetCompanyList = hasPermission(COMPANY_CLIENTS_GET);
  const [totalAgents, setTotalAgents] = useState(0);
  const [dataProfile, setDataProfile] = useState({
    name: null,
    position: null,
    placement: null,
    form_activity_name: null,
  });
  const [selectedDateRange, setSelectedDateRange] = useState({
    start_date: moment().subtract(1, "months"),
    end_date: moment(),
  });
  const [shiftCompanyId, setShiftCompanyId] = useState<number | null>(null);
  const [dataAgents, setDataAgents] = useState([]);
  const [isMaxAgents, setIsMaxAgents] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [agentFilterParams, setAgentFilterParams] =
    useState<IGetAgentsPaginateParams>({
      page: 1,
      rows: 10,
      name: "",
      company_id: null,
      is_enabled: 1,
    });
  useEffect(() => {
    if (companyId) {
      setAgentFilterParams((prev) => ({
        ...prev,
        company_id: companyId,
      }));

      setShiftCompanyId(companyId);
    }
  }, [companyId]);
  const {
    data: dataRawAgents,
    isLoading: loadingAgents,
    refetch: refetchAgents,
  } = useQuery(
    [AGENTS_GET, agentFilterParams],
    () =>
      AgentService.getAgents(
        isAllowedToGetAgents,
        axiosClient,
        agentFilterParams
      ),
    {
      enabled:
        isAllowedToGetAgents && visible && !!agentFilterParams.company_id,
      select: (response: AxiosResponse<IGetAgentsPaginateSucceedResponse>) => {
        return response.data.data;
      },
      onSuccess: (data) => {
        setDataAgents(data.data);
        setTotalAgents(data.total);
      },
      onError: (error) => {
        notificationError({
          message: "Failed to get list of employee (agent).",
        });
      },
    }
  );

  const onChangeSearchAgents = (e) => {
    setTimeout(
      () => setAgentFilterParams((prev) => ({ ...prev, name: e.target.value })),
      500
    );
  };

  const handleSelect = (value, checked) => {
    const currentSelected = value;
    let newSelectedAgents = [];
    let newSelectedAgentIds = [];
    if (checked && selectedAgents?.length < 20) {
      newSelectedAgents = [...selectedAgents, currentSelected];
    } else {
      newSelectedAgents = selectedAgents.filter(
        (obj) => obj.id !== currentSelected?.id
      );
    }
    newSelectedAgentIds = newSelectedAgents.map((item) => item?.id);
    setSelectedAgents(newSelectedAgents);
    // setDataSchedule((prev) => ({ ...prev, user_ids: newSelectedAgentIds }));

    handleCheckMaxAgents(newSelectedAgents);
  };

  const handleSelectAll = () => {
    setSelectedAgents(dataAgents);
    // setDataSchedule((prev) => ({
    //   ...prev,
    //   user_ids: dataAgents.map((item) => item?.id),
    // }));

    handleCheckMaxAgents(dataAgents);
  };

  const handleUnselectAll = () => {
    setSelectedAgents([]);
    // setDataSchedule((prev) => ({ ...prev, user_ids: [] }));

    handleCheckMaxAgents([]);
  };

  const handleCheckMaxAgents = (selectedAgents) => {
    if (selectedAgents?.length >= 20) {
      setIsMaxAgents(true);
    } else {
      setIsMaxAgents(false);
    }
  };

  const isCompanySelected = !!agentFilterParams.company_id;
  const handleOnFormSubmitted = useCallback(
    async (fieldValues: { rentang_waktu?: [Moment, Moment] }) => {
      try {
        if (!fieldValues.rentang_waktu?.length) return;

        const from = fieldValues.rentang_waktu[0].toDate();
        const to = fieldValues.rentang_waktu[1].toDate();

        // validasi employee
        if (selectedAgents.length === 0) {
          notificationError({
            message: "Please select at least 1 employee",
          });
          return;
        }

        const staffIds = selectedAgents.map((item) => item.id);
        // 🔥 payload simpel
        const payload = {
          from,
          to,
          user_ids: staffIds,
        };

        const { file, fileName } = (await AttendanceService.exportShiftData(
          axiosClient,
          payload
        )) as AttendanceExportExcelDataResult;

        downloadFile(file, fileName);

        notificationSuccess({
          message: `Successfully downloaded file ${fileName}`,
        });

        onClose();
      } catch (error) {
        console.log("error ", error);
        notificationError({
          message: `Failed to download file.`,
        });
      }
    },
    [selectedAgents]
  );
  return (
    <DrawerCore
      visible={visible}
      title="Export Shift Data"
      buttonOkText={"Export Data"}
      iconButtonText={<DownloadOutlined />}
      onClick={() => form.submit()}
      buttonCancelText={"Cancel"}
      onButtonCancelClicked={onClose}
      onClose={onClose}
    >
      <div className="">
        <div className={"space-y-6"}>
          <Form
            layout="vertical"
            form={form}
            onFinish={handleOnFormSubmitted}
            validateMessages={{
              required: "This field is required!",
            }}
          >
            {/* Pick export date range */}
            <Form.Item name="rentang_waktu" label="Time Range" required>
              <RangePicker
                format="DD MMM YYYY"
                className="w-full"
                allowClear={false}
                value={[
                  selectedDateRange.start_date,
                  selectedDateRange.end_date,
                ]}
                onCalendarChange={(value) => {
                  if (value) {
                    let startDate = value[0];
                    let endDate = value[1];
                    setSelectedDateRange({
                      start_date: startDate,
                      end_date: endDate,
                    });
                  }
                }}
              />
            </Form.Item>
            <div className="mb-2 ">
              <Collapse
                className="col-span-2 bg-transparent rounded-md"
                expandIconPosition="right"
                expandIcon={({ isActive }) => (
                  <RightOutlined rotate={isActive ? 90 : 0} />
                )}
              >
                <Collapse.Panel
                  key={"1"}
                  header={
                    <div className="flex items-center justify-between w-full">
                      <p className="text-md">Select Employee</p>
                      {/* {selectedAgents?.length ? (
                                      <div
                                        className="flex items-center gap-2 bg-backdrop text-primary100 
                                        px-3 py-1 rounded-full mig-caption--bold">
                                        <p>{selectedAgents?.length} Employees Selected</p>
                                      </div>
                                    ) : (
                                      <div
                                        className="flex items-center gap-2 bg-danger bg-opacity-[0.15] text-danger 
                                        px-3 py-1 rounded-full text-[10px] font-bold">
                                        <AlerttriangleIconSvg size={18} color={"#BF4A40"} />
                                        <p>No employees selected yet</p>
                                      </div>
                                    )} */}
                    </div>
                  }
                >
                  <div className="grid grid-cols-1 gap-4">
                    {isMaxAgents && (
                      <div className="flex items-center justify-between bg-notice bg-opacity-[0.15] px-4 py-3 rounded-md">
                        <div className="flex items-center gap-2">
                          <InfoCircleIconSvg color={"#ED962F"} size={18} />
                          <p className="mig-caption--medium text-xs text-onprogress">
                            Maximum number of employees selected is 20 people.
                          </p>
                        </div>
                        {/* <button onClick={} className="bg-transparent p-0 m-0 flex items-center">
                                        <XIconSvg size={16} color={"#4D4D4D"} />
                                      </button> */}
                      </div>
                    )}

                    <div className="flex flex-col  items-center gap-2">
                      <Input
                        allowClear
                        style={{ width: `100%` }}
                        suffix={<SearchOutlined />}
                        placeholder="Search Employee Name.."
                        onChange={onChangeSearchAgents}
                        disabled={
                          !isAllowedToGetAgents || !agentFilterParams.company_id
                        }
                      />

                      <div className="w-full ">
                        <Select
                          allowClear
                          showSearch
                          value={agentFilterParams.company_id ?? undefined}
                          disabled={!isAllowedToGetCompanyList || !!companyId}
                          placeholder="Select Company"
                          style={{ width: `100%` }}
                          onChange={(value) => {
                            setAgentFilterParams((prev) => ({
                              ...prev,
                              company_id: value,
                              page: 1,
                            }));
                            setShiftCompanyId(value);
                            // setDataShifts([]);
                            setDataAgents([]);
                            setSelectedAgents([]);
                            setTotalAgents(0);
                            // setDataSchedule((prev) => ({
                            //     ...prev,
                            //     user_ids: [],
                            //     shift_id: null,
                            // }));
                          }}
                          onClear={() => {
                            setShiftCompanyId(null);
                            // setDataShifts([]);
                            setDataAgents([]);
                            setSelectedAgents([]);
                            setTotalAgents(0);
                            setAgentFilterParams((prev) => ({
                              ...prev,
                              company_id: null,
                            }));
                            // setDataSchedule((prev) => ({
                            //     ...prev,
                            //     user_ids: [],
                            //     shift_id: null,
                            // }));
                          }}
                          optionFilterProp="children"
                          filterOption={(
                            input,
                            option: { label: string; value: number }
                          ) =>
                            option?.label
                              ?.toLowerCase()
                              .includes(input.toLowerCase())
                          }
                        >
                          {companyList?.map((item) => (
                            <Select.Option
                              key={item.id}
                              value={item.id}
                              label={item.name}
                            >
                              {item.name}
                            </Select.Option>
                          ))}
                        </Select>
                      </div>
                    </div>
                    {isCompanySelected && (
                      <div className="flex justify-between items-center gap-2">
                        <p className="mig-caption--bold text-mono30">
                          List of Employee
                        </p>
                        {selectedAgents?.length < agentFilterParams?.rows ? (
                          <button
                            className="mig-caption--bold text-primary100 bg-transparent 
                                      hover:opacity-75"
                            onClick={handleSelectAll}
                            type="button"
                          >
                            Select All
                          </button>
                        ) : (
                          <button
                            className="mig-caption--bold text-primary100 bg-transparent 
                                      hover:opacity-75"
                            onClick={handleUnselectAll}
                            type="button"
                          >
                            Deselect All
                          </button>
                        )}
                      </div>
                    )}
                    {!agentFilterParams.company_id ? (
                      <div className="flex items-center gap-2 bg-secondary100 bg-opacity-10 px-4 py-3 rounded-md">
                        <InfoCircleIconSvg color="#00589F" size={18} />
                        <p className="mig-caption--medium text-secondary100">
                          Please select a company first to see employee list
                        </p>
                      </div>
                    ) : (
                      <Table
                        rowKey={(record) => record.id}
                        className="tableTalentCandidate"
                        dataSource={dataAgents}
                        loading={loadingAgents}
                        pagination={{
                          defaultCurrent: 1,
                          current: agentFilterParams.page,
                          pageSize: agentFilterParams.rows,
                          total: totalAgents,
                          showSizeChanger: false,
                          simple: true,
                          // pageSizeOptions: [10, 20],
                          // showTotal: (total, range) =>
                          //   `Showing ${range[0]}-${range[1]} of ${total} items`,
                        }}
                        onChange={(pagination, filters, sorter) => {
                          setAgentFilterParams((prev) => ({
                            ...prev,
                            page: pagination.current,
                            rows: pagination.pageSize,
                          }));
                        }}
                        onRow={(record, idx) => {
                          return {
                            onClick: () => {
                              const isChecked = selectedAgents.some(
                                (selected) => selected?.id === record?.id
                              );
                              handleSelect(record, isChecked ? false : true);
                            },
                          };
                        }}
                        columns={[
                          {
                            title: undefined,
                            dataIndex: "candidate",
                            key: "candidate",
                            render: (_, record, cardIdx) => {
                              const isChecked = selectedAgents.some(
                                (item) => item.id === record.id
                              );
                              return (
                                <div
                                  className={`p-3 relative hover:bg-backdrop rounded-md flex gap-2
                                            items-center mb-2 border border-mono100 cursor-pointer ${
                                              isChecked
                                                ? "bg-backdrop"
                                                : "bg-transparent"
                                            }`}
                                >
                                  <div className="flex w-11/12 items-center gap-2">
                                    <img
                                      src={generateStaticAssetUrl(
                                        record?.profile_image?.link
                                      )}
                                      alt="profile image"
                                      className="w-8 h-8 rounded-full object-cover"
                                    />
                                    {/* </div> */}
                                    <div className="flex flex-col ">
                                      <p className="mig-body">{record?.name}</p>
                                      <p className="mig-caption text-neutrals90">
                                        {record.position ?? "-"}
                                      </p>
                                    </div>
                                  </div>
                                  <Checkbox
                                    key={record.id}
                                    value={record}
                                    checked={isChecked}
                                    onChange={(e) =>
                                      handleSelect(
                                        e.target.value,
                                        e.target.checked
                                      )
                                    }
                                  />
                                </div>
                              );
                            },
                          },
                        ]}
                      />
                    )}
                  </div>
                </Collapse.Panel>
              </Collapse>
              <div className="flex flex-wrap gap-2 items-center mt-3">
                {selectedAgents?.map((item) => (
                  <Tag
                    key={item?.id}
                    closable
                    onClose={() => handleSelect(item, false)}
                    className="flex items-center gap-2 bg-backdrop p-2 rounded-md mig-caption--medium"
                  >
                    <UsercircleIconSvg color="#35763B" size={20} />
                    <p>{item?.name}</p>
                  </Tag>
                ))}
              </div>
            </div>
          </Form>
        </div>
      </div>
    </DrawerCore>
  );
};
