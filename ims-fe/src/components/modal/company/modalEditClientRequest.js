import { LoadingOutlined } from "@ant-design/icons";
import {
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  notification,
} from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { PRICING_SCHEME_GET, SERVICE_TYPE_GET } from "lib/features";

import { CheckIconSvg } from "../../icon";

const modalEditClientRequest = ({
  visible,
  handleCancel,
  recordActive,
  onClose,
  initProps,
}) => {
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetServiceType = hasPermission(SERVICE_TYPE_GET);
  const [instanceForm] = Form.useForm();
  const [dataPricingScheme, setDataPricingScheme] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const isAllowedToGetPricingScheme = hasPermission(PRICING_SCHEME_GET);
  const [loadingGetCompany, setLoadingGetCompany] = useState(false);
  const [companyList, setCompanyList] = useState([]);
  const [dataServiceType, setDataServiceType] = useState([]);

  useEffect(() => {
    getServiceType();
  }, []);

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

  useEffect(() => {
    setLoadingGetCompany(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getCompanyClientList`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setCompanyList(res2.data);
        setLoadingGetCompany(false);
      });
  }, []);

  const handleSubmit = (values) => {
    // console.log("Form Values:", values);
    // const payload = {
    //       // year: dataCompany.year,
    //       id:recordActive ? recordActive.id :null,
    //       catalogue_name:values.catalogue_name,
    //       service_agreement_id:service_agreement_id,
    //       catalogue_description:values.catalogue_description,
    //       price:values.price,
    //       pricing_scheme_id:values.pricing_scheme
    //     };
    //     // console.log('Json stringify ', JSON.stringify(payload))
    //     setLoadingCreate(true);
    //     fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addServiceCatalogue`, {
    //       method: "POST",
    //       headers: {
    //         Authorization: JSON.parse(initProps),
    //         "Content-Type": "application/json",
    //       },
    //       body: JSON.stringify(payload),
    //     })
    //       .then((response) => response.json())
    //       .then((response2) => {
    //         setLoadingCreate(false);
    //         if (response2.status == 200) {
    //           handleCancel()
    //           notification.success({
    //             message: `Service Catalogue has successfully added`,
    //             duration: 3,
    //             // onClose: () => {
    //             //   rt.push("/company/workdayschedule/");
    //             // },
    //           });
    //         } else {
    //           notification.error({
    //             message: `Add Service Catalogue has failed. ${response2.message}`,
    //             duration: 3,
    //           });
    //         }
    //       })
    //       .catch((err) => {
    //         setLoadingCreate(false);
    //         notification.error({
    //           message: `Add Service Catalogue has failed. ${err.response}`,
    //           duration: 3,
    //         });
    //       });
    handleCancel();
    // lanjut proses API, dll
  };

  return (
    <Modal
      open={visible}
      onCancel={handleCancel}
      className="modalCore"
      title={recordActive ? "Edit Client Request" : "Add Client Request"}
      footer={null}
      width={664}
    >
      <div className="flex flex-col gap-4 ">
        <Form layout="vertical" form={instanceForm} onFinish={handleSubmit}>
          <div className={"flex flex-row gap-5"}>
            <Form.Item
              label="Client Name"
              name={"client"}
              rules={[
                {
                  required: true,
                  message: "Client must be filled",
                },
              ]}
              className="w-1/2"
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
                    instanceForm.setFieldsValue({ client: value });
                  }}
                  placeholder={"Select Client Name"}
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
              className="w-1/2"
            >
              <div>
                <Select
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ service_name: value });
                  }}
                  placeholder={"Select Service Name"}
                >
                  {dataServiceType?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </div>
            </Form.Item>
          </div>
          <div className={"flex gap-5"}>
            <Form.Item
              label="Charge Code"
              name={"charge_code"}
              rules={[
                {
                  required: true,
                  message: "Please Select Charge Code",
                },
              ]}
              className="w-1/2"
            >
              <div>
                <Select
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ charge_code: value });
                  }}
                  placeholder={"Select Charge Code"}
                >
                  {dataServiceType?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </div>
            </Form.Item>
            <Form.Item
              label="Catalogue Name"
              name={"catalogue_name"}
              rules={[
                {
                  required: true,
                  message: "Catalogue Name must be filled",
                },
              ]}
              className="w-1/2"
            >
              <div>
                <Select
                  onChange={(value) => {
                    instanceForm.setFieldsValue({ catalogue_name: value });
                  }}
                  placeholder={"Select Catalogue Name"}
                >
                  {dataServiceType?.map((service) => (
                    <Select.Option value={service.id}>
                      <p>{service.name}</p>
                    </Select.Option>
                  ))}
                </Select>
              </div>
            </Form.Item>
          </div>
          <div className={"flex gap-5"}>
            <div className={"w-1/2 flex gap-5"}>
              <Form.Item
                label="Quantity"
                name={"quantity"}
                rules={[
                  {
                    required: true,
                    message: "Quantity must be filled",
                  },
                ]}
                className="w-1/3"
              >
                <InputNumber placeholder="0" />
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
                className="w-1/3"
              >
                <Select
                  defaultValue="High"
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
              </Form.Item>
              <div className={"w-1/3"}></div>
            </div>
            <div className={"w-1/2"}></div>
          </div>
          <div className={"flex gap-5"}>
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
              label="PIC Contact"
              name={"pic_contact"}
              rules={[
                { required: true, message: "PIC Contact must be filled" },
              ]}
              className="w-1/3"
            >
              <Input placeholder="Input PIC Contact" />
            </Form.Item>
            <Form.Item
              label="Budget"
              name={"budget"}
              rules={[
                { required: true, message: "Please input budget" },
                {
                  pattern: /^[0-9]+$/,
                  message: "Budget must contain only numbers",
                },
              ]}
              className="w-1/3"
            >
              <Input
                placeholder="0"
                //   maxLength={13}
                prefix="Rp "
                inputMode="numeric"
                onInput={(e) => {
                  // Pastikan hanya angka
                  e.target.value = e.target.value.replace(/[^0-9]/g, "");
                }}
              />
            </Form.Item>
          </div>
          <div className={"flex gap-5"}>
            <Form.Item
              label="Internal PIC Name"
              name={"internal_pic_name"}
              rules={[
                {
                  required: true,
                  message: "Internal PIC Name must be filled",
                },
              ]}
              className="w-1/3"
            >
              <div>
                <Input placeholder="Input Internal PIC Name" />
              </div>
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
              <div>
                <DatePicker
                  onChange={(date) => {
                    instanceForm.setFieldValue("request_date", date);
                  }}
                  className={"w-full"}
                  placeholder="Select Request date"
                />
              </div>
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
              <div>
                <DatePicker
                  onChange={(date) => {
                    instanceForm.setFieldValue("deadline_date", date);
                  }}
                  className={"w-full"}
                  placeholder="Select Deadline date"
                />
              </div>
            </Form.Item>
          </div>
          <div className={"flex gap-5"}>
            <Form.Item
              label="Requirement Details"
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
            <div className="w-1/2" />
          </div>
          <button
            type="submit"
            className={"w-full bg-primary100 py-2 px-4  rounded-[5px]"}
          >
            {loadingCreate ? (
              <LoadingOutlined style={{ color: "white" }} />
            ) : (
              <div className={"flex gap-1.5 justify-center items-center"}>
                <CheckIconSvg size={16} color={"white"} />
                <p className={"text-white font-roboto font-medium text-sm/4"}>
                  {recordActive ? "Save Changes" : "Add Client Request"}
                </p>
              </div>
            )}
          </button>
        </Form>
      </div>
    </Modal>
  );
};

export default modalEditClientRequest;
