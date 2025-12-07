import {
  CalendarOutlined,
  MailOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import {
  Button,
  DatePicker,
  Empty,
  Form,
  Input,
  Select,
  Table,
  Upload,
  message,
  notification,
} from "antd";
import moment from "moment";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useRouter } from "next/router";
import QueryString from "qs";
import { useEffect, useMemo, useState } from "react";

import DrawerCreateClient from "components/drawer/companies/clients/drawerClientCompanyCreate";
// import enUS from 'antd/es/calendar/locale/en_US';
import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import {
  COMPANY_CLIENTS_GET,
  COMPANY_CLIENT_ADD,
  PRICING_SCHEME_GET,
  SERVICE_AGREEMENT_DETAIL,
  SERVICE_STATUS_GET,
  SERVICE_TYPE_GET,
} from "lib/features";

import {
  ArrowRightIconSvg,
  CheckIconSvg,
  CirclePlusIconSvg,
  DeleteTablerIconSvg,
  UploadIconSvg,
} from "../../../../../components/icon";
import Layout from "../../../../../components/layout-dashboard";
import st from "../../../../../components/layout-dashboard-management.module.css";
import { generateStaticAssetUrl } from "../../../../../lib/helper";
import httpcookie from "cookie";

const { RangePicker } = DatePicker;

const UpdateServiceAgreement = ({
  initProps,
  dataProfile,
  sidemenu,
  serviceAgreementId,
}) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const tok = initProps;
  const isAllowedToGetServiceStatus = hasPermission(SERVICE_STATUS_GET);
  const isAllowedToGetServiceType = hasPermission(SERVICE_TYPE_GET);
  const isAllowedToGetPricingScheme = hasPermission(PRICING_SCHEME_GET);
  const isAllowedToGetCompanyClient = hasPermission(COMPANY_CLIENTS_GET);
  const isAllowedToGetServiceAgreementDetail = hasPermission(
    SERVICE_AGREEMENT_DETAIL
  );
  const rt = useRouter();
  const [dates, setDates] = useState([]);
  const [instanceForm] = Form.useForm();
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [companyList, setCompanyList] = useState([]);
  const [loadingGetCompany, setLoadingGetCompany] = useState(false);
  const [companyId, setCompanyId] = useState(null);
  const [dataServiceType, setDataServiceType] = useState([]);
  const [dataServiceStatus, setDataServiceStatus] = useState([]);
  const [dataPricingScheme, setDataPricingScheme] = useState([]);
  const [catalogues, setCatalogues] = useState([{ key: Date.now() }]);
  const [dataChargeCode, setDataChargeCode] = useState([]);
  const [drawablecreate, setDrawablecreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const pathArr = rt.pathname.split("/").slice(1);
  const [dataEdit, setDataEdit] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [uidFileRemove, setUidFileRemove] = useState([]);
  const [currentStatus, setCurrentStatus] = useState(null);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const pageBreadcrumbValue = useMemo(() => [
    { name: "Service Agreement", hrefValue: "/company/serviceagreement" },
    { name: "Edit Service" },
  ]);

  // const disabledDate = (current) => {
  //     if (!current) return false;

  //     // tanggal sebelum hari ini tetap disable
  //     if (current.isBefore(moment().startOf("day"))) return true;

  //     // kalau start date sudah dipilih, finish date tidak boleh sebelum start
  //     if (dates && dates[0]) {
  //         return current.isBefore(dates[0], "day");
  //     }

  //     return false;
  // };

  const addCatalogue = () => {
    setCatalogues([...catalogues, { key: Date.now() }]);
  };

  useEffect(() => {
    getServiceType();
    getServiceStatus();
    getPricingScheme();
    fetchDataDetail();
  }, []);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (companyId) {
      getChargeCode();
    }
  }, [companyId]);

  const getChargeCode = () => {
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

  const getServiceType = () => {
    if (!isAllowedToGetServiceType) {
      permissionWarningNotification("Get", "Service Type");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceType`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceType(res2.data);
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

  const getServiceStatus = () => {
    if (!isAllowedToGetServiceStatus) {
      permissionWarningNotification("Get", "Service Status");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllServiceStatus`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataServiceStatus(res2.data);
          // instanceForm.setFieldsValue({ service_status: 1 });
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

  const getPricingScheme = () => {
    if (!isAllowedToGetPricingScheme) {
      permissionWarningNotification("Get", "Pricing Scheme");
      // setloaddatatable(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAllPricingScheme`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataPricingScheme(res2.data);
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
    if (!isAllowedToGetServiceAgreementDetail) {
      permissionWarningNotification("Get", "Service Agreement Detail");
      // setloaddatatable(false);
      return;
    }
    try {
      fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/getServiceAgreementDetail?id=${serviceAgreementId}`,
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
          setCompanyId(res2.data?.companyclient?.id);
          setDataEdit(res2.data);
          const selectedChargeCodeIds = value.chargecodes.map(
            (item) => item.id
          );
          const mapped = value.pksfile.map((f) => ({
            uid: `${f.id}`, // unik
            name: f.link.split("/").pop(),
            status: "done",
            url: generateStaticAssetUrl(f.link), // agar bisa preview
            isServerFile: true, // penanda
          }));

          setFileList(mapped);
          setCurrentStatus(value.latest_status?.servicestatus?.name);
          instanceForm.setFieldsValue({
            client_id: res2.data?.companyclient?.id,
            service_type_id: res2.data?.service_type_id,
            service_status: value?.latest_status?.servicestatus?.id,
            service_name: value.service_name,
            service_description: value.service_description,
            time_range: [moment(value.start_date), moment(value.end_date)],
            pic_name: value.pic_name,
            phone_number: value.phone_number,
            email: value.email,
            address_location: value.address_location,
            pks_mig_number: value.pks_name,
            pks_client_number: value.pks_client_number,
            chargecodes: selectedChargeCodeIds,
            cut_off_date: value.cut_off_date,
            billable_date: value.billable_date,
            service_catalogues: value.servicecatalogue,
            files: mapped,
          });
          setCatalogues(value.servicecatalogue);
          setDates([moment(value.start_date), moment(value.end_date)]);
        });
    } catch (err) {
      // setError(err.message || "Something went wrong");
    } finally {
      // setLoading(false);
    }
  };

  const handleCreateServiceAgreement = async () => {
    try {
      const values = await instanceForm.validateFields();
      if (values) {
        // setModalConfirm(true);
        const fd = new FormData();

        fd.append("client_id", String(values.client_id));
        fd.append("id", serviceAgreementId);
        fd.append("service_type_id", String(values.service_type_id));
        fd.append("service_name", values.service_name);
        fd.append("status", values.service_status);
        fd.append("service_description", values.service_description);

        // time_range
        fd.append(
          "start_date",
          moment(values.time_range[0]).format("YYYY-MM-DD")
        );
        fd.append(
          "end_date",
          moment(values.time_range[1]).format("YYYY-MM-DD")
        );

        fd.append("service_status", values.service_status);
        fd.append("pic_name", values.pic_name);
        fd.append("phone_number", values.phone_number);
        fd.append("email", values.email);
        fd.append("address_location", values.address_location);
        fd.append("pks_name", values.pks_mig_number);
        fd.append("pks_client_number", values.pks_client_number);

        // chargecodes
        values.chargecodes?.forEach((c) => {
          fd.append("charge_codes[]", String(c));
        });

        uidFileRemove?.forEach((id) => {
          fd.append("delete_file_ids[]", id);
        });

        // cut off & billable
        fd.append("cut_off_date", parseInt(values.cut_off_date));
        fd.append("billable_date", parseInt(values.billable_date));

        // files
        fileList?.forEach((file) => {
          if (!file.isServerFile) {
            // baru, jadi boleh diupload
            fd.append("files[]", file.originFileObj);
          }
        });

        // service_catalogues
        values.service_catalogues.forEach((item, idx) => {
          fd.append(
            `service_catalogues[${idx}][catalogue_name]`,
            item.catalogue_name
          );
          fd.append(
            `service_catalogues[${idx}][description]`,
            item.catalogue_description
          );
          fd.append(`service_catalogues[${idx}][price]`, item.price);
          fd.append(
            `service_catalogues[${idx}][pricing_scheme_id]`,
            String(item.pricing_scheme_id)
          );
        });

        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateServiceAgreement`, {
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
              instanceForm.resetFields();
              notification.success({
                message: `Service Agreement has successfully updated`,
                duration: 3,
                onClose: () => {
                  rt.push("/company/serviceagreement/");
                },
              });
            } else {
              notification.error({
                message: `Update Service Agreement has failed. ${response2.message}`,
                duration: 3,
              });
            }
          })
          .catch((err) => {
            setLoadingCreate(false);
            notification.error({
              message: `Update Service Agreement has failed. ${err.response}`,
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
      tok={initProps}
      dataProfile={dataProfile}
      sidemenu={sidemenu}
      pathArr={pathArr}
      st={st}
      idpage={serviceAgreementId}
      fixedBreadcrumbValues={pageBreadcrumbValue}
    >
      <div className="lg:col-span-3 flex flex-col rounded-[10px] border border-neutrals70 shadow-desktopCard bg-white">
        <div className="flex flex-col md:flex-row items-start md:items-center md:justify-between px-6 py-4 border-b">
          <div>
            <h4 className="text-[16px] leading-6 text-[#424242] font-inter font-bold mb-1.5">
              Edit Service Agreement
            </h4>
            <p className={"text-sm/6 text-[#757575] font-inter font-normal"}>
              Please fill the required field
            </p>
          </div>
          <div className={"flex gap-4"}>
            <div
              onClick={() => rt.push("/company/serviceagreement")}
              className={
                "bg-white rounded-[5px] border border-[#808080] hover:cursor-pointer px-4 py-2"
              }
            >
              <p className={"text-[#808080] text-sm/4 font-roboto font-medium"}>
                Cancel
              </p>
            </div>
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
          </div>
        </div>
        <Form layout="vertical" form={instanceForm} className="">
          <div className={"pl-6 py-4 pr-[270px] border-b flex flex-col gap-5"}>
            <p className={"text-sm/6 text-[#424242] font-inter font-semibold"}>
              SERVICE AGREEMENT
            </p>

            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Client"
                name={"client_id"}
                rules={[
                  {
                    required: true,
                    message: "Client must be filled",
                  },
                ]}
                className="w-1/2"
              >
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
                    setCompanyId(value);
                  }}
                  placeholder={"Select Client"}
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
                label="Service Type"
                name={"service_type_id"}
                rules={[
                  {
                    required: true,
                    message: "Service Type must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Select
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ service_type_id: value });
                  }}
                  placeholder={"Select Service Type"}
                >
                  {dataServiceType?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Service Name"
                name={"service_name"}
                rules={[
                  {
                    required: true,
                    message: "Service Name must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Input.TextArea rows={5} placeholder="Input Service Name" />
              </Form.Item>
              <Form.Item
                label="Service Description"
                name={"service_description"}
                rules={[
                  {
                    required: true,
                    message: "Service Description must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Input.TextArea
                  rows={5}
                  placeholder="Input Service Description"
                />
              </Form.Item>
            </div>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Time Range"
                name={"time_range"}
                rules={[
                  {
                    required: true,
                    message: "Time Range must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <RangePicker
                  style={{ width: "100%" }}
                  placeholder={["Start Date", "Finish Date"]}
                  format="YYYY-MM-DD"
                  separator={<ArrowRightIconSvg style={{ color: "#4D4D4D" }} />}
                  suffixIcon={<CalendarOutlined style={{ color: "#4D4D4D" }} />}
                  // disabledDate={disabledDate}
                  // onCalendarChange={(val) => setDates(val)}
                  allowClear
                />
              </Form.Item>
              <Form.Item
                label="Service Status"
                name={"service_status"}
                rules={[
                  {
                    required: true,
                    message: "Please select service status",
                  },
                ]}
                className="w-1/2"
              >
                <Select
                  // disabled
                  // defaultValue={1}

                  onChange={(value) => {
                    // setStatus(value);
                    const selected = dataServiceStatus.find(
                      (x) => x.id === value
                    );

                    if (selected?.name.toLowerCase() === "draft") {
                      message.error(
                        "Tidak bisa mengubah status menjadi Draft."
                      );
                      return; // jangan update form
                    }

                    instanceForm.setFieldsValue({ service_status: value });
                  }}
                  style={{
                    width: 116,
                    borderRadius: 8,
                  }}
                  dropdownStyle={{ borderRadius: 8 }}
                >
                  {dataServiceStatus?.map((status) => (
                    <Select.Option
                      disabled={
                        currentStatus == "Active"
                          ? status.name === "Draft"
                          : null
                      }
                      key={status.id}
                      value={status.id}
                    >
                      <p>{status.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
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
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="Address Location"
                name={"address_location"}
                className="w-1/2"
              >
                <Input.TextArea rows={5} placeholder="Input Address Location" />
              </Form.Item>
              <Form.Item label="Upload PKS File">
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
                  Upload Files (Maximum 5 MB / file).
                </p>
              </Form.Item>
            </div>
            <div className={"flex flex-row gap-5"}>
              <Form.Item
                label="PKS MIG Number"
                name={"pks_mig_number"}
                rules={[
                  {
                    required: true,
                    message: "PKS MIG Number must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Input placeholder="Input PKS MIG Number" />
              </Form.Item>
              <Form.Item
                label="PKS Client Number"
                name={"pks_client_number"}
                rules={[
                  {
                    required: true,
                    message: "PKS Client Number must be filled",
                  },
                ]}
                className="w-1/2"
              >
                <Input placeholder="Input PKS Client Number" />
              </Form.Item>
            </div>
          </div>
          <div className={"pl-6 py-4 pr-[270px] border-b flex flex-col gap-5"}>
            <p className={"text-sm/6 text-[#424242] font-inter font-semibold"}>
              Charge Code
            </p>
            <div className={"flex gap-5"}>
              <Form.Item
                label="Select Charge Code"
                name="chargecodes"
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
          </div>
          <div className={"pl-6 py-4 pr-[270px] border-b flex flex-col gap-5"}>
            <p className={"text-sm/6 text-[#424242] font-inter font-semibold"}>
              Billing Cycle
            </p>
            <div className={"flex gap-5"}>
              <Form.Item
                label="Cut Off Date"
                name="cut_off_date"
                className={"w-1/2"}
                rules={[{ required: true, message: "Pilih cut off date" }]}
              >
                <Select placeholder="Pilih tanggal">
                  {days.map((day) => (
                    <Select.Option key={day} value={day}>
                      {day}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                label="Billable Date"
                name="billable_date"
                dependencies={["cut_off_date"]}
                className={"w-1/2"}
                rules={[
                  { required: true, message: "Pilih billable date" },

                  // custom validator
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const cutOff = getFieldValue("cut_off_date");

                      // baru validasi kalau dua2nya sudah diisi
                      if (!cutOff || !value) return Promise.resolve();

                      if (value < cutOff) {
                        return Promise.reject(
                          new Error(
                            "Billable date cannot be before the cut-off date."
                          )
                        );
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Select placeholder="Pilih tanggal">
                  {days.map((day) => (
                    <Select.Option key={day} value={day}>
                      {day}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
          </div>
          <div className={"pl-6 py-4 pr-[270px] border-b flex flex-col gap-5"}>
            <p className={"text-sm/6 text-[#424242] font-inter font-semibold"}>
              Service Catalogue
            </p>
            {catalogues.map((item, index) => (
              <div
                className={
                  "border border-[#E5E5E5] rounded-[16px] p-5 flex flex-col gap-5"
                }
              >
                <div className={"flex flex-row items-center gap-5"}>
                  <p
                    className={
                      "text-sm/6 font-inter font-semibold text-[#424242]"
                    }
                  >
                    CATALOGUE {index + 1}
                  </p>
                  <div
                    onClick={() => removeCatalogue(item.key)}
                    className={"hover:cursor-pointer"}
                  >
                    <DeleteTablerIconSvg size={20} color={"#BF4A40"} />
                  </div>
                </div>
                <div className={"flex flex-row gap-5"}>
                  <Form.Item
                    label="Catalogue Name"
                    name={["service_catalogues", index, "catalogue_name"]}
                    rules={[
                      {
                        required: true,
                        message: "Catalogue Name must be filled",
                      },
                    ]}
                    className="w-1/2"
                  >
                    <Input placeholder="Input Catalogue Name" />
                  </Form.Item>
                  <Form.Item
                    label="Catalogue Description"
                    name={[
                      "service_catalogues",
                      index,
                      "catalogue_description",
                    ]}
                    rules={[
                      {
                        required: true,
                        message: "Catalogue Description must be filled",
                      },
                    ]}
                    className="w-1/2"
                  >
                    <Input.TextArea
                      rows={5}
                      placeholder="Input Catalogue Description"
                    />
                  </Form.Item>
                </div>
                <div className={"flex flex-row gap-5"}>
                  <Form.Item
                    label="Price"
                    name={["service_catalogues", index, "price"]}
                    rules={[{ required: true, message: "Please input price" }]}
                    className="w-1/2"
                  >
                    <Input
                      type="number"
                      prefix="Rp. "
                      min={0}
                      placeholder="0"
                    />
                  </Form.Item>
                  <Form.Item
                    label="Pricing Scheme"
                    name={["service_catalogues", index, "pricing_scheme_id"]}
                    rules={[
                      { required: true, message: "Select pricing scheme" },
                    ]}
                    className="w-1/2"
                  >
                    <Select
                      onChange={(value) => {
                        instanceForm.setFieldsValue({
                          service_catalogues: [
                            ...instanceForm.getFieldValue("service_catalogues"), // ambil dulu array existing
                          ],
                        });

                        // lalu isi index-nya
                        instanceForm.setFieldValue(
                          ["service_catalogues", index, "pricing_scheme_id"],
                          value
                        );
                      }}
                      placeholder="Select pricing scheme"
                    >
                      {dataPricingScheme?.map((status) => (
                        <Select.Option key={status.id} value={status.id}>
                          <p>{status.name}</p>
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>
              </div>
            ))}

            <Button
              type="dashed"
              onClick={addCatalogue}
              icon={<CirclePlusIconSvg color={"#35763B"} size={16} />}
              className={
                "px-4 py-2.5 w-fit flex gap-1.5 justify-center items-center"
              }
              style={{
                //   width: "100%",
                borderColor: "#35763B",
                color: "#35763B",
              }}
            >
              <p className={"text-sm/4 font-roboto font-medium"}>
                Add Catalogue
              </p>
            </Button>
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
              // triggerRefreshCompanyClientList((prev) => ++prev);
            }}
          />
        </AccessControl>
      </div>
    </Layout>
  );
};

export async function getServerSideProps({ req, res, params }) {
  const serviceAgreementId = params.serviceAgreementId;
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

  return {
    props: {
      initProps,
      dataProfile,
      sidemenu: "serviceagreement",
      serviceAgreementId,
    },
  };
}

export default UpdateServiceAgreement;
