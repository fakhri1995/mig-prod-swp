import { Form, Input, Select, Spin, notification } from "antd";
import React, { useEffect, useState } from "react";

import { useAccessControl } from "contexts/access-control";

import { permissionWarningNotification } from "../../../lib/helper";
import CustomTextEditor from "../../CustomTextEditor";
import ButtonSys from "../../button";
import { TrashIconSvg } from "../../icon";
import { InputRequired } from "../../input";
import { Label } from "../../typography";
import DrawerCore from "../drawerCore";

const DrawerEmailTemplateCreate = ({
  visible,
  onvisible,
  initProps,
  setRefresh,
  isAllowedToAdd,
  setLoadingCreate,
  loadingCreate,
}) => {
  /**
   * Dependencies
   */
  const [instanceForm] = Form.useForm();

  // USESTATE
  const [dataTemplate, setDataTemplate] = useState({
    id: null,
    name: "",
    subject: "",
    body: "",
  });
  const [disabledCreate, setDisabledCreate] = useState(true);
  const [textEditorContent, setTextEditorContent] = useState("");

  // USEEFFECT
  // Validate input field
  useEffect(() => {
    if (
      dataTemplate.name !== "" &&
      dataTemplate.subject !== "" &&
      textEditorContent.length > 1
    ) {
      setDisabledCreate(false);
    } else {
      setDisabledCreate(true);
    }
  }, [dataTemplate, textEditorContent]);

  //HANDLER
  const onChangeInput = (e) => {
    setDataTemplate({
      ...dataTemplate,
      [e.target.name]: e.target.value,
    });
  };

  const clearData = () => {
    setDataTemplate({
      id: null,
      name: "",
      subject: "",
      body: "",
    });
  };

  const handleCreateTemplate = () => {
    if (!isAllowedToAdd) {
      permissionWarningNotification("Menambah", "Template Email Rekrutmen");
      return;
    }
    setLoadingCreate(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/addRecruitmentEmailTemplate`,
      {
        method: "POST",
        headers: {
          Authorization: JSON.parse(initProps),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataTemplate),
      }
    )
      .then((response) => response.json())
      .then((response2) => {
        setRefresh((prev) => prev + 1);
        if (response2.success) {
          notification.success({
            message: `Template email berhasil ditambahkan.`,
            duration: 3,
          });
          setTimeout(() => {
            onvisible(false);
            clearData();
          }, 500);
        } else {
          notification.error({
            message: `Gagal menambahkan template email. ${response2.message}`,
            duration: 3,
          });
        }
        setLoadingCreate(false);
      })
      .catch((err) => {
        notification.error({
          message: `Gagal menambahkan template email. ${err.response}`,
          duration: 3,
        });
        setLoadingCreate(false);
      });
  };

  return (
    <DrawerCore
      title={"Add Template Email"}
      visible={visible}
      onClose={() => {
        clearData();
        onvisible(false);
      }}
      buttonOkText={"Save Template"}
      onClick={handleCreateTemplate}
      disabled={disabledCreate}
    >
      <Spin spinning={loadingCreate}>
        <div className="flex flex-col">
          <p className="mb-6 text-red-500 text-xs italic">
            *This information is required to filled
          </p>
          <Form
            layout="vertical"
            form={instanceForm}
            className="grid grid-cols-2 gap-x-6"
          >
            <Form.Item
              label="Template Name"
              name={"name"}
              rules={[
                {
                  required: true,
                  message: "Template Name is required",
                },
              ]}
              className="col-span-2"
            >
              <div>
                <Input
                  value={dataTemplate.name}
                  name={"name"}
                  onChange={onChangeInput}
                />
              </div>
            </Form.Item>

            <Form.Item
              label="Subject"
              name={"subject"}
              rules={[
                {
                  required: true,
                  message: "Subject is required",
                },
              ]}
              className="col-span-2"
            >
              <div>
                <Input
                  value={dataTemplate.subject}
                  name={"subject"}
                  onChange={onChangeInput}
                />
              </div>
            </Form.Item>
            <Form.Item
              label="Body"
              name={"body"}
              rules={[
                {
                  required: true,
                  message: "Body is required",
                },
              ]}
              className="col-span-2"
            >
              <div>
                <CustomTextEditor
                  placeholder={""}
                  value={dataTemplate.body}
                  onChange={(content, delta, source, editor) => {
                    setDataTemplate((prev) => ({
                      ...prev,
                      body: content,
                    }));
                    setTextEditorContent(editor.getText(content));
                  }}
                />
              </div>
            </Form.Item>
          </Form>
        </div>
      </Spin>
    </DrawerCore>
  );
};

export default DrawerEmailTemplateCreate;
