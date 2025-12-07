import { PlusCircleOutlined } from "@ant-design/icons";
import {
  Button,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  Select,
  Upload,
  notification,
} from "antd";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";

import DrawerCreateClient from "components/drawer/companies/clients/drawerClientCompanyCreate";
import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import {
  CLIENT_REQUEST_UPDATE,
  COMPANY_CLIENTS_GET,
  COMPANY_CLIENT_ADD,
  SERVICE_AGREEMENT_ATTENDANCE_CODES_BY_COMPANY,
  SERVICE_CATALOGUE_GET,
  SERVICE_NAME_GET,
  USERS_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import { CheckIconSvg, UploadIconSvg } from "../../../../../components/icon";
import Layout from "../../../../../components/layout-dashboard";
import st from "../../../../../components/layout-dashboard-management.module.css";
import { generateStaticAssetUrl } from "../../../../../lib/helper";
import httpcookie from "cookie";

const { RangePicker } = DatePicker;

function UpdateClientRequest({
  initProps,
  dataProfile,
  sidemenu,
  clientrequestId,
}) {
  /**
   * Dependencies
   */

  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetCompanyClient = hasPermission(COMPANY_CLIENTS_GET);
  const isAllowedToUpdateClientRequest = hasPermission(CLIENT_REQUEST_UPDATE);
  const isAllowedToGetServiceName = hasPermission(SERVICE_NAME_GET);
  const isAllowedToGetServiceCatalogue = hasPermission(SERVICE_CATALOGUE_GET);
  const isAllowedToGetChargeCode = hasPermission(
    SERVICE_AGREEMENT_ATTENDANCE_CODES_BY_COMPANY
  );
  const isAllowedToGetUser = hasPermission(USERS_GET);
  const rt = useRouter();
  const [dataClientRequestStatus, setDataClientRequestStatus] = useState([]);
  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pageBreadcrumbValue = useMemo(() => [
    { name: "Client Request", hrefValue: "/company/clientrequest" },
    { name: "Edit Client Request" },
  ]);
  const [instanceForm] = Form.useForm();
  const [dates, setDates] = useState([]);
  const [companyList, setCompanyList] = useState([]);
  const [loadingGetCompany, setLoadingGetCompany] = useState(false);
  const [catalogues, setCatalogues] = useState([{ key: Date.now() }]);
  const [drawablecreate, setDrawablecreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataServiceType, setDataServiceType] = useState([]);
  const [companyId, setCompanyId] = useState(null);
  const [dataEdit, setDataEdit] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [uidFileRemove, setUidFileRemove] = useState([]);
  const [currentStatus, setCurrentStatus] = useState(null);
  const [dataChargeCode, setDataChargeCode] = useState([]);
  const [serviceAgreementId, setServiceAgreementId] = useState(null);
  const [dataServiceCatalogue, setDataServiceCatalogue] = useState([]);
  const [dataServiceName, setDataServiceName] = useState([]);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [dataStatus, setDataStatus] = useState(null);
  const [dataUser, setDataUser] = useState([]);
  const statusTransitions = {
    Open: ["Open", "In Progress", "Cancelled"],
    "In Progress": ["In Progress", "Suspended", "Done", "Cancelled"],
    Suspended: ["Suspended", "In Progress", "Cancelled"],
    Done: ["Done", "In Progress", "Closed"],
    Cancelled: ["Cancelled", "In Progress", "Closed"],
    Closed: [],
  };

  useEffect(() => {
    getDataCompany();
  }, []);

  useEffect(() => {
    fetchDataDetail();
    getDataUser();
    getClientRequestStatus();
  }, []);

  const getDataCompany = () => {
    if (!isAllowedToGetCompanyClient) {
      permissionWarningNotification("Get", "Company Client");
      // setloaddatatable(false);
      return;
    }
    setLoadingGetCompany(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyClientList?with_mig=true`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setCompanyList(res2.data);
        setLoadingGetCompany(false);
      });
  };

  const getDataUser = () => {
    if (!isAllowedToGetUser) {
      permissionWarningNotification("Get", "Data User");
      // setloaddatatable(false);
      return;
    }
    fetch(
      // `${process.env.NEXT_PUBLIC_BACKEND_URL}/getAssignToList?assignable_type=1`,
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getFilterUsers?type=1`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        setDataUser(res2.data);
      });
  };

  useEffect(() => {
    if (companyId) {
      getAllServiceName();
      getChargeCode();
    }
  }, [companyId]);

  useEffect(() => {
    if (serviceAgreementId) {
      getAllCatalogue();
    }
  }, [serviceAgreementId]);

  const getAllServiceName = () => {
    if (!isAllowedToGetServiceName) {
      permissionWarningNotification("Get", "Service Name");
      // setloaddatatable(false);
      return;
    }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceName?client_id=${companyId}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceName(res2.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const getAllCatalogue = () => {
    if (!isAllowedToGetServiceCatalogue) {
      permissionWarningNotification("Get", "Service Catalogue");
      // setloaddatatable(false);
      return;
    }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceCatalogue?service_agreement_id=${serviceAgreementId}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceCatalogue(res2.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const getChargeCode = () => {
    if (!isAllowedToGetChargeCode) {
      permissionWarningNotification("Get", "Charge Code");
      // setloaddatatable(false);
      return;
    }
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getAttendanceCodesByCompany?company_id=${companyId}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataChargeCode(res2.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const fetchDataDetail = async () => {
    try {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientRequestDetail?id=${clientrequestId}`,
        {
          method: `GET`,
          headers: {
            Authorization: JSON.parse(initProps),
            "Content-Type": "application/json",
          },
        }
      )
        .then((res) => res.json())
        .then((res2) => {
          let value = res2.data;
          setCompanyId(res2.data?.companyclientrequest?.id);
          setDataEdit(res2.data);
          setServiceAgreementId(value.service_agreement_id);
          const selectedChargeCodeIds = value.chargecodesclientrequest.map(
            (item) => item.id
          );
          const mapped = value?.clientrequestfile?.map((f) => ({
            uid: `${f.id}`, // unik
            name: f.link.split("/").pop(),
            status: "done",
            url: generateStaticAssetUrl(f.link), // agar bisa preview
            isServerFile: true, // penanda
          }));
          setDataStatus({
            id: res2.data.latest_status.client_request_status_id,
            name: res2.data.latest_status.clientrequeststatus.name,
          });
          setFileList(mapped);
          instanceForm.setFieldsValue({
            client_id: res2.data?.companyclientrequest?.id,
            chargecodes: selectedChargeCodeIds,
            service_name: value.service_agreement_id,
            catalogue_name: value.service_catalogue_id,
            pic_name: value.pic_name,
            phone_number: value.phone_number,
            email: value.email,
            request_date: moment(value.request_date),
            deadline_date: moment(value.deadline_date),
            priority: value.priority_id,
            quantity: value.quantity,
            quantity_fulfilled: value.quantity_fulfilled,
            internal_pic_id: value.internal_pic_id,
            requirement_details: value.requirement_details,
            client_request_status:
              value.latest_status?.client_request_status_id,
            files: mapped,
          });
        });
    } catch (err) {
      // setError(err.message || "Something went wrong");
    } finally {
      // setLoading(false);
    }
  };

  const getClientRequestStatus = () => {
    // if (!isAllowedToGetServiceStatus) {
    //   permissionWarningNotification("Get", "Service Status");
    //   // setloaddatatable(false);
    //   return;
    // }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllClientRequestStatus`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataClientRequestStatus(res2.data);
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const handleCreateServiceAgreement = async () => {
    try {
      const values = await instanceForm.validateFields();
      if (values) {
        // setModalConfirm(true);
        const fd = new FormData();

        fd.append("client_id", String(values.client_id));
        fd.append("id", clientrequestId);
        fd.append("service_agreement_id", String(values.service_name));
        fd.append("service_catalogue_id", String(values.catalogue_name));
        fd.append("priority_id", String(values.priority));
        fd.append("quantity", values.quantity);
        fd.append("quantity_fulfilled", values.quantity_fulfilled);
        fd.append("status", values.client_request_status);
        fd.append(
          "request_date",
          moment(values.request_date).format("YYYY-MM-DD")
        );
        fd.append(
          "deadline_date",
          moment(values.deadline_date).format("YYYY-MM-DD")
        );

        fd.append("pic_name", values.pic_name);
        fd.append("internal_pic_id", String(values.internal_pic_id));
        fd.append("phone_number", values.phone_number);
        if (values?.email) {
          fd.append("email", values.email);
        }
        fd.append("requirement_details", values.requirement_details);

        // chargecodes
        values?.chargecodes?.forEach((c) => {
          fd.append("charge_codes[]", String(c));
        });

        uidFileRemove?.forEach((id) => {
          fd.append("delete_file_ids[]", id);
        });

        // files
        fileList?.forEach((file) => {
          if (!file.isServerFile) {
            // baru, jadi boleh diupload
            fd.append("files[]", file.originFileObj);
          }
        });

        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateAllClientRequest`, {
          method: "POST",
          headers: {
            Authorization: JSON.parse(initProps),
            // "Content-Type": "application/json",
          },
          body: fd,
        })
          .then((response) => response.json())
          .then((response2) => {
            setLoadingCreate(false);
            if (response2.status == 200) {
              notification.success({
                message: `Client Request has successfully updated`,
                duration: 3,
                onClose: () => {
                  rt.push("/company/clientrequest/");
                },
              });
            } else {
              notification.error({
                message: `Update Client Request has failed. ${response2.message}`,
                duration: 3,
              });
            }
          })
          .catch((err) => {
            setLoadingCreate(false);
            notification.error({
              message: `Update Request has failed. ${err.response}`,
              duration: 3,
            });
          });
        // Kirim ke API
      }
    } catch (errorInfo) {
      console.log("❌ Form invalid:", errorInfo);
    }
  };

  const getAllowedStatusOptions = (currentStatusName) => {
    const allowedNames = statusTransitions[currentStatusName] || [];

    return dataClientRequestStatus
      .filter((s) => allowedNames.includes(s.name))
      .map((s) => ({
        label: s.name,
        value: s.id, // ini dipakai sebagai value dropdown kamu
      }));
  };

  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathArr}
      fixedBreadcrumbValues={pageBreadcrumbValue}
      st={st}
    >
      {/* <div className="lg:col-span-3 flex flex-col px-4 pt-3 pb-0 border-neutrals70 bg-white">
        <Calendar
          fullscreen={true}
          // headerRender={headerRender}
          dateFullCellRender={dateFullCellRender}
        />
      </div> */}
      <div className="lg:col-span-3 flex flex-col rounded-[10px] border border-neutrals70 shadow-desktopCard bg-white">
        <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between px-6 py-4 border-b">
          <div>
            <h4 className="text-[16px] leading-6 text-[#424242] font-inter font-bold mb-1.5">
              Update Client Request
            </h4>
            <p className={"text-sm/6 text-[#757575] font-inter font-normal"}>
              Please fill the required field
            </p>
          </div>
          <div className={"flex gap-4"}>
            <div
              onClick={() => rt.push("/company/clientrequest")}
              className={
                "bg-white rounded-[5px] border border-[#808080] hover:cursor-pointer px-4 py-2"
              }
            >
              <p className={"text-[#808080] text-sm/4 font-roboto font-medium"}>
                Cancel
              </p>
            </div>
            {isAllowedToUpdateClientRequest && (
              <Button
                type={"primary"}
                loading={loadingCreate}
                onClick={() => handleCreateServiceAgreement()}
                className="btn btn-sm text-white font-semibold px-4 py-2 border 
                        bg-primary100 hover:bg-primary75 border-primary100 
                        hover:border-primary75 focus:bg-primary100 focus:border-primary100 
                        flex-nowrap w-full md:w-fit"
                icon={<CheckIconSvg size={16} color={`white`} />}
              >
                Save Changes
              </Button>
            )}
          </div>
        </div>
        <Form layout="vertical" form={instanceForm} className="">
          <div className={"pl-6 py-4 pr-[270px] border-b flex flex-col gap-5"}>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Client Name"
                name={"client_id"}
                rules={[
                  {
                    required: true,
                    message: "Client must be filled",
                  },
                ]}
                className="w-1/3"
              >
                <Select
                  disabled
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ client_id: value });
                    instanceForm.setFieldsValue({ chargecodes: [] });
                    instanceForm.resetFields(["service_name"]);
                    instanceForm.resetFields(["catalogue_name"]);
                    setCompanyId(value);
                  }}
                  placeholder={"Select Client Name"}
                  notFoundContent={
                    <div className={"flex flex-col items-center -mt-4"}>
                      <Empty
                        description="Data not found"
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                      />
                      <div
                        onClick={() => setDrawablecreate(true)}
                        className={
                          "hover:cursor-pointer px-4 py-2 rounded-[5px] flex justify-center items-center gap-1.5 border border-primary100"
                        }
                      >
                        <PlusCircleOutlined
                          style={{ fontSize: 16, color: "#35763B" }}
                        />
                        <p
                          className={
                            "text-primary100 text-sm/4 font-roboto font-medium"
                          }
                        >
                          Add Client
                        </p>
                      </div>
                    </div>
                  }
                >
                  {companyList?.map((company) => (
                    <Select.Option key={company.id} value={company.id}>
                      {company.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                label="Service Name"
                name={"service_name"}
                rules={[
                  {
                    required: true,
                    message: "Please Select Service Name",
                  },
                ]}
                className="w-1/3"
              >
                <Select
                  disabled
                  onChange={(value) => {
                    setServiceAgreementId(value);
                    instanceForm.setFieldsValue({ service_name: value });
                    instanceForm.resetFields(["catalogue_name"]);
                  }}
                  placeholder={"Select Service Name"}
                >
                  {dataServiceName?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                label="Select Charge Code"
                name="chargecodes"
                className="w-1/3"
                // rules={[{ required: true, message: "Charge Code must choose" }]}
              >
                <Select mode="multiple" allowClear placeholder="Select Charge">
                  {dataChargeCode?.map((charge) => (
                    <Select.Option key={charge.id} value={charge.id}>
                      <p>{charge.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Catalogue Name"
                name={"catalogue_name"}
                rules={[
                  {
                    required: true,
                    message: "Catalogue Name must be filled",
                  },
                ]}
                className="w-1/3"
              >
                <Select
                  disabled
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ catalogue_name: value });
                  }}
                  placeholder={"Select Catalogue Name"}
                >
                  {dataServiceCatalogue?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <div className={"w-1/3 flex gap-5"}>
                <Form.Item
                  label="Fullfilled"
                  name={"quantity_fulfilled"}
                  dependencies={["quantity"]}
                  rules={[
                    {
                      required: true,
                      message: "Quantity Fullfield must be filled",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const qty = getFieldValue("quantity");
                        if (value && qty && value > qty) {
                          return Promise.reject(
                            "Fullfield cannot exceed Quantity"
                          );
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                  className="w-1/2"
                >
                  <InputNumber disabled min={0} placeholder="0" />
                </Form.Item>
                <Form.Item
                  label="Quantity"
                  name={"quantity"}
                  rules={[
                    {
                      required: true,
                      message: "Quantity must be filled",
                    },
                  ]}
                  className="w-1/2"
                >
                  <InputNumber min={0} placeholder="0" />
                </Form.Item>
              </div>
              <div className={"w-1/3 flex gap-5"}>
                <Form.Item
                  label="Priority"
                  name={"priority"}
                  rules={[
                    {
                      required: true,
                      message: "Priority must be selected",
                    },
                  ]}
                  className="w-1/2"
                >
                  <Select
                    className="priority-select "
                    // style={{ width: "auto" }}
                    options={[
                      { value: 1, label: "Urgent" },
                      { value: 2, label: "High" },
                      { value: 3, label: "Medium" },
                      { value: 4, label: "Low" },
                    ]}
                    suffixIcon={
                      <svg
                        width="16"
                        height="16"
                        fill="none"
                        stroke="black"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4 6l4 4 4-4" />
                      </svg>
                    }
                  />
                </Form.Item>
                <Form.Item
                  label="Status"
                  name={"client_request_status"}
                  rules={[
                    {
                      required: true,
                      message: "Please select status",
                    },
                  ]}
                  className="w-1/2"
                >
                  <Select
                    // defaultValue="Status"
                    disabled
                    placeholder="Select status"
                    options={getAllowedStatusOptions(dataStatus?.name)}
                  />
                </Form.Item>
              </div>
            </div>
            <p className={"text-sm/6 font-inter font-semibold text-[#424242]"}>
              CLIENT
            </p>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="PIC Name"
                name={"pic_name"}
                rules={[
                  {
                    required: true,
                    message: "PIC Name must be filled",
                  },
                ]}
                className="w-1/3"
              >
                <Input placeholder="Input PIC Name" />
              </Form.Item>
              <Form.Item
                label="Phone Number"
                name={"phone_number"}
                rules={[
                  { required: true, message: "Please input your phone number" },
                  {
                    pattern: /^[0-9]+$/,
                    message: "Phone number must contain only numbers",
                  },
                  {
                    min: 10,
                    max: 13,
                    message: "Phone number must be between 10–13 digits",
                  },
                ]}
                className="w-1/3"
              >
                <Input
                  placeholder="Enter phone number"
                  maxLength={13}
                  prefix="+62 "
                  inputMode="numeric"
                  onInput={(e) => {
                    // Pastikan hanya angka
                    e.target.value = e.target.value.replace(/[^0-9]/g, "");
                  }}
                />
              </Form.Item>
              <Form.Item
                label="Email"
                name={"email"}
                rules={[
                  {
                    type: "email",
                    message: "Please enter a valid email address",
                  },
                ]}
                className="w-1/3"
              >
                <Input placeholder="e.g. example@email.com" allowClear />
              </Form.Item>
            </div>
            <div className={"flex gap-5"}>
              <Form.Item
                label="Internal PIC Name"
                name={"internal_pic_id"}
                rules={[
                  {
                    required: true,
                    message: "Internal PIC Name must be filled",
                  },
                ]}
                className="w-1/3"
              >
                <Select
                  showSearch
                  optionFilterProp="children"
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ internal_pic_id: value });
                  }}
                  placeholder={"Select Internal PIC Name"}
                >
                  {dataUser?.map((user) => (
                    <Select.Option value={user.id}>{user.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                label="Request Date"
                name={"request_date"}
                rules={[
                  {
                    required: true,
                    message: "Please select request date",
                  },
                ]}
                className="w-1/3"
              >
                <DatePicker
                  onChange={(date) => {
                    instanceForm.setFieldValue("request_date", date);
                  }}
                  className={"w-full"}
                  placeholder="Select Request date"
                />
              </Form.Item>
              <Form.Item
                label="Deadline Date"
                name={"deadline_date"}
                rules={[
                  {
                    required: true,
                    message: "Please select Deadline date",
                  },
                ]}
                className="w-1/3"
              >
                <DatePicker
                  onChange={(date) => {
                    instanceForm.setFieldValue("deadline_date", date);
                  }}
                  className={"w-full"}
                  placeholder="Select Deadline date"
                />
              </Form.Item>
            </div>
            <div className={"flex gap-5"}>
              <Form.Item
                label="Notes"
                name={"requirement_details"}
                rules={[
                  {
                    required: true,
                    message: "Requirement Details must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Input.TextArea rows={5} placeholder="Requirement Details" />
              </Form.Item>
              <Form.Item label="Upload File" name="files">
                <Upload
                  multiple
                  fileList={fileList}
                  beforeUpload={(file) => {
                    const isLt5MB = file.size / 1024 / 1024 < 5;
                    if (!isLt5MB) {
                      message.error("File harus kurang dari 5MB!");
                      return Upload.LIST_IGNORE;
                    }
                    return false;
                  }}
                  onChange={({ fileList: newList }) => {
                    // simpan ke state
                    setFileList(newList);

                    // simpan ke form
                    instanceForm.setFieldValue("files", newList);
                  }}
                  onRemove={(file) => {
                    let temp = uidFileRemove;
                    if (file?.isServerFile) {
                      temp.push(file.uid);
                      setUidFileRemove(temp);
                    }
                    const newList = fileList.filter((f) => f.uid !== file.uid);
                    setFileList(newList);
                    instanceForm.setFieldValue("files", newList);
                  }}
                >
                  <div className="bg-white flex justify-center gap-1.5 items-center rounded-[5px] border border-[#35763B] w-[126px] h-9">
                    <UploadIconSvg size={16} color={"#35763B"} />
                    <p className="text-primary100 text-sm/4 font-roboto font-medium">
                      Upload File
                    </p>
                  </div>
                </Upload>

                <p className="text-xs/4 text-[#808080] italic mt-2">
                  Upload Files (Maximum 5 MB).
                </p>
              </Form.Item>
            </div>
          </div>
        </Form>
        <AccessControl hasPermission={COMPANY_CLIENT_ADD}>
          <DrawerCreateClient
            title="Add Client"
            buttonOkText="Save"
            initProps={initProps}
            visible={drawablecreate}
            onvisible={setDrawablecreate}
            onSucceed={() => {
              getDataCompany();
              // triggerRefreshCompanyClientList((prev) => ++prev);
            }}
          />
        </AccessControl>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ req, res, params }) {
  const clientrequestId = params.clientrequestId;
  var initProps = {};
  const reqBody = {
    page: 1,
    rows: 50,
    order_by: "asc",
  };
  if (req && req.headers) {
    const cookies = req.headers.cookie;
    if (!cookies) {
      res.writeHead(302, { Location: "/login" });
      res.end();
    }
    if (typeof cookies === "string") {
      const cookiesJSON = httpcookie.parse(cookies);
      initProps = cookiesJSON.token;
    }
  }
  const resourcesGP = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/detailProfile`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
    }
  );
  const resjsonGP = await resourcesGP.json();
  const dataProfile = resjsonGP;
  return {
    props: {
      initProps,
      dataProfile,
      // dataCompanyList,
      // dataLocations,
      sidemenu: "clientrequest",
      clientrequestId,
    },
  };
}

export default UpdateClientRequest;
