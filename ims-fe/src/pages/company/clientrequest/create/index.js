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
  CLIENT_REQUEST_CREATE,
  COMPANY_CLIENTS_GET,
  COMPANY_CLIENT_ADD,
  SERVICE_AGREEMENT_ATTENDANCE_CODES_BY_COMPANY,
  SERVICE_CATALOGUE_GET,
  SERVICE_NAME_GET,
  USERS_GET,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import { CheckIconSvg, UploadIconSvg } from "../../../../components/icon";
import Layout from "../../../../components/layout-dashboard";
import st from "../../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

const { RangePicker } = DatePicker;

function ClientRequestCreate({ initProps, dataProfile, sidemenu }) {
  /**
   * Dependencies
   */

  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetServiceName = hasPermission(SERVICE_NAME_GET);
  const isAllowedToGetServiceCatalogue = hasPermission(SERVICE_CATALOGUE_GET);
  const isAllowedToAddClientRequest = hasPermission(CLIENT_REQUEST_CREATE);
  const isAllowedToGetCompanyClient = hasPermission(COMPANY_CLIENTS_GET);
  const isAllowedToGetChargeCode = hasPermission(
    SERVICE_AGREEMENT_ATTENDANCE_CODES_BY_COMPANY
  );

  const isAllowedToGetUser = hasPermission(USERS_GET);
  const rt = useRouter();
  const [loadingCreate, setLoadingCreate] = useState(false);
  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);

  // Breadcrumb title
  const pageBreadcrumbValue = useMemo(() => [
    { name: "Client Request", hrefValue: "/company/clientrequest" },
    { name: "Add Client Request" },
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
  const [dataChargeCode, setDataChargeCode] = useState([]);
  const [dataServiceName, setDataServiceName] = useState([]);
  const [serviceAgreementId, setServiceAgreementId] = useState(null);
  const [dataServiceCatalogue, setDataServiceCatalogue] = useState([]);
  const [dataUser, setDataUser] = useState([]);

  useEffect(() => {
    getDataCompany();
    getDataUser();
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

  const handleCreateServiceAgreement = async () => {
    try {
      const values = await instanceForm.validateFields();
      if (values) {
        // setModalConfirm(true);
        const fd = new FormData();

        fd.append("client_id", String(values.client_id));
        fd.append("service_agreement_id", String(values.service_name));
        fd.append("service_catalogue_id", values.catalogue_name);
        fd.append("priority_id", values.priority);
        fd.append("quantity", values.quantity);

        fd.append(
          "request_date",
          moment(values.request_date).format("YYYY-MM-DD")
        );
        fd.append(
          "deadline_date",
          moment(values.deadline_date).format("YYYY-MM-DD")
        );

        fd.append("pic_name", values.pic_name);
        fd.append("internal_pic_id", values.internal_pic_id);
        fd.append("phone_number", values.phone_number);
        if (values?.email) {
          fd.append("email", values.email);
        }
        fd.append("requirement_details", values.requirement_details);

        // chargecodes
        values?.chargecodes?.forEach((c) => {
          fd.append("charge_codes[]", String(c));
        });

        // files
        values.files?.forEach((file) => {
          fd.append("files[]", file.originFileObj);
        });

        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/createClientRequest`, {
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
                message: `Client Request has successfully created`,
                duration: 3,
                onClose: () => {
                  rt.push("/company/clientrequest/");
                },
              });
            } else {
              notification.error({
                message: `Create Client Request has failed. ${response2.message}`,
                duration: 3,
              });
            }
          })
          .catch((err) => {
            setLoadingCreate(false);
            notification.error({
              message: `Client Request has failed. ${err.response}`,
              duration: 3,
            });
          });
        // Kirim ke API
      }
    } catch (errorInfo) {
      console.log("❌ Form invalid:", errorInfo);
    }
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
              Add Client Request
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
            {isAllowedToAddClientRequest && (
              <Button
                loading={loadingCreate}
                type={"primary"}
                onClick={() => handleCreateServiceAgreement()}
                className="btn btn-sm text-white font-semibold px-4 py-2 border 
                        bg-primary100 hover:bg-primary75 border-primary100 
                        hover:border-primary75 focus:bg-primary100 focus:border-primary100 
                        flex-nowrap w-full md:w-fit"
                icon={<CheckIconSvg size={16} color={`white`} />}
              >
                Add Request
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
                <div>
                  <Select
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
                </div>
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
                <div>
                  <Select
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
                </div>
              </Form.Item>
              <Form.Item
                label="Charge Code"
                name={"chargecodes"}
                rules={[
                  {
                    required: true,
                    message: "Please Select Charge Code",
                  },
                ]}
                className="w-1/3"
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
                <div>
                  <Select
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
                </div>
              </Form.Item>
              <div className={"w-1/3 flex gap-5"}>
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
                    // defaultValue="High"
                    className="priority-select "
                    // style={{ width: "auto" }}
                    options={[
                      { value: 1, label: "Urgent" },
                      { value: 2, label: "High" },
                      { value: 3, label: "Medium" },
                      { value: 4, label: "Low" },
                    ]}
                    onChange={(value) => {
                      instanceForm.setFieldsValue({ priority: value });
                    }}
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
              </div>
              <div className={"w-1/3"}>
                {/* <Form.Item
                  label="Status"
                  name={"status"}
                  rules={[
                    {
                      required: true,
                      message: "Priority must be selected",
                    },
                  ]}
                  className="w-1/2"
                >
                  <Select
                    defaultValue="Status"
                    className="priority-select "
                    // style={{ width: "auto" }}
                    options={[
                      { value: "High", label: "High" },
                      { value: "Medium", label: "Medium" },
                      { value: "Low", label: "Low" },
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
                </Form.Item> */}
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
                <div>
                  <Input placeholder="Input PIC Name" />
                </div>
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
                    const deadline =
                      instanceForm.getFieldValue("deadline_date");

                    // Kalau request date di-clear (date = null)
                    if (!date) {
                      instanceForm.setFieldValue("request_date", null);
                      return;
                    }

                    // Kalau deadline ada, dan deadline < request_date → clear deadline
                    if (deadline && deadline < date.startOf("day")) {
                      instanceForm.setFieldValue("deadline_date", null);
                    }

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
                  disabledDate={(current) => {
                    const requestDate =
                      instanceForm.getFieldValue("request_date");
                    if (!requestDate) return false;
                    return current && current < requestDate.startOf("day");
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
              <Form.Item label="Upload PKS File" name="files">
                <Upload
                  multiple
                  beforeUpload={(file) => {
                    const isLt5MB = file.size / 1024 / 1024 < 5;
                    if (!isLt5MB) {
                      message.error("File harus kurang dari 5MB!");
                      return Upload.LIST_IGNORE;
                    }
                    return false; // prevent auto upload
                  }}
                  onChange={({ fileList }) => {
                    instanceForm.setFieldValue("files", fileList); // simpan semua file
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
                  Upload Files (Maximum 5 MB / file).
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
            }}
          />
        </AccessControl>
      </div>
    </Layout>
  );
}

export async function getServerSideProps({ req, res }) {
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
    },
  };
}

export default ClientRequestCreate;
