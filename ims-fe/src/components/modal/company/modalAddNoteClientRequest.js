import { LoadingOutlined } from "@ant-design/icons";
import { Form, Input, Modal, Select, Spin, Table, notification } from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { PRICING_SCHEME_GET } from "lib/features";

import { CheckIconSvg } from "../../icon";

const ModalAddNoteClientRequest = ({
  visible,
  handleCancel,
  onClose,
  getNotes,
  initProps,
  client_request_id,
}) => {
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }

  const [instanceForm] = Form.useForm();
  const [loadingCreate, setLoadingCreate] = useState(false);

  const handleSubmit = (values) => {
    // console.log("Form Values:", values);
    const payload = {
      // year: dataCompany.year,
      client_request_id: parseInt(client_request_id),
      notes: values.notes,
    };
    // console.log('Json stringify ', JSON.stringify(payload))
    setLoadingCreate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addNotesClientRequest`, {
      method: "POST",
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
          getNotes();
          handleCancel();
          notification.success({
            message: `Notes has successfully added`,
            duration: 3,
            // onClose: () => {
            //   rt.push("/company/workdayschedule/");
            // },
          });
        } else {
          notification.error({
            message: `Add Notese has failed. ${response2.message}`,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        setLoadingCreate(false);
        notification.error({
          message: `Add Notes has failed. ${err.response}`,
          duration: 3,
        });
      });
    instanceForm.resetFields();
    handleCancel();
    // lanjut proses API, dll
  };

  return (
    <Modal
      open={visible}
      onCancel={handleCancel}
      className="modalCore"
      title={"Add Note"}
      footer={null}
      width={482}
    >
      <div className="flex flex-col gap-4 ">
        <Form layout="vertical" form={instanceForm} onFinish={handleSubmit}>
          <Form.Item
            label="Notes"
            name={"notes"}
            rules={[
              {
                required: true,
                message: "Notes must be filled",
              },
            ]}
            className="w-full"
          >
            <div>
              <Input.TextArea rows={5} placeholder="input Notes" />
            </div>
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
                  Add Note
                </p>
              </div>
            )}
          </button>
        </Form>
      </div>
    </Modal>
  );
};

export default ModalAddNoteClientRequest;
