import { LoadingOutlined } from "@ant-design/icons";
import { Form, Input, Modal, Select, Spin, Table, notification } from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { PRICING_SCHEME_GET } from "lib/features";

import { CheckIconSvg } from "../../icon";

const ModalAddCatalogue = ({
  visible,
  handleCancel,
  recordActive,
  service_agreement_id,
  onClose,
  handleRefresh,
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

  useEffect(() => {
    getPricingScheme();
  }, []);

  useEffect(() => {
    // console.log("record active ", recordActive);
    if (recordActive != null) {
      instanceForm.setFieldsValue({
        catalogue_name: recordActive?.catalogue_name,
        description: recordActive?.catalogue_description,
        pricing_scheme: recordActive?.pricing_scheme_id,
        price: recordActive?.price,
      });
    }
  }, [recordActive]);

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

  const handleSubmit = (values) => {
    const payload = {
      // year: dataCompany.year,
      id: recordActive ? recordActive?.id : null,
      catalogue_name: values.catalogue_name,
      service_agreement_id: parseInt(service_agreement_id),
      catalogue_description: values.description,
      price: parseInt(values.price),
      pricing_scheme_id: values.pricing_scheme,
    };
    let url = "";
    if (recordActive) {
      url = "updateServiceCatalogue";
    } else {
      url = "addServiceCatalogue";
    }
    //     // console.log('Json stringify ', JSON.stringify(payload))
    setLoadingCreate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${url}`, {
      method: recordActive ? "PUT" : "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => response.json())
      .then((response2) => {
        setLoadingCreate(false);
        if (response2.status == 200) {
          instanceForm.resetFields();
          handleRefresh();
          handleCancel();
          notification.success({
            message: `Service Catalogue has successfully${
              recordActive ? " Updated" : " Added"
            }`,
            duration: 3,
            // onClose: () => {
            //   rt.push("/company/workdayschedule/");
            // },
          });
        } else {
          notification.error({
            message: `${
              recordActive ? "Update" : "Add"
            } Service Catalogue has failed. ${response2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        setLoadingCreate(false);
        notification.error({
          message: `${
            recordActive ? "Update" : "Add"
          } Service Catalogue has failed. ${err.response}`,
          duration: 3,
        });
      });

    // lanjut proses API, dll
  };

  return (
    <Modal
      open={visible}
      onCancel={handleCancel}
      className="modalCore"
      title={recordActive ? "Edit Catalogue" : "Add Catalogue"}
      footer={null}
      width={482}
    >
      <div className="flex flex-col gap-4 ">
        <Form layout="vertical" form={instanceForm} onFinish={handleSubmit}>
          <Form.Item
            label="Catalogue Name"
            name={"catalogue_name"}
            rules={[
              {
                required: true,
                message: "Catalogue Name must be filled",
              },
            ]}
            className="w-full"
          >
            <Input placeholder="Input Catalogue Name" />
          </Form.Item>
          <Form.Item
            label="Price"
            name={"price"}
            rules={[
              {
                required: true,
                message: "Price must be filled",
              },
            ]}
            className="w-full"
          >
            <Input type="number" prefix="Rp. " min={0} placeholder="0" />
          </Form.Item>
          <Form.Item
            label="Pricing Scheme"
            name={"pricing_scheme"}
            rules={[
              {
                required: true,
                message: "Pricing Scheme must be choosed",
              },
            ]}
            className="w-full"
          >
            <Select
              loading={loading}
              onChange={(value) => {
                instanceForm.setFieldValue("pricing_scheme", value);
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
          <Form.Item
            label="Description"
            name={"description"}
            rules={[
              {
                required: true,
                message: "Description must be filled",
              },
            ]}
            className="w-full"
          >
            <Input.TextArea rows={5} placeholder="input Description" />
          </Form.Item>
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
                  {recordActive ? "Save Changes" : "Add Catalogue"}
                </p>
              </div>
            )}
          </button>
        </Form>
      </div>
    </Modal>
  );
};

export default ModalAddCatalogue;
