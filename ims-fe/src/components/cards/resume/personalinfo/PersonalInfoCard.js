import { Button, Form, Input, Space, notification } from "antd";
import { useState } from "react";
import { useEffect } from "react";

import { useAccessControl } from "contexts/access-control";

import { RESUME_PERSONAL_INFO_UPDATE } from "lib/features";

import MdChevronDown from "assets/vectors/md-chevron-down.svg";
import MdChevronUp from "assets/vectors/md-chevron-up.svg";

import { CheckIconSvg, EditCvIconSvg, XIconSvg } from "../../../icon";
import InformationColumn from "../InformationColumn";
import InformationColumnEdit from "../InformationColumnEdit";

// Currently use for Training, Certifications, and Achievements section in resume
const PersonalInfoCard = ({
  idResume,
  initProps,
  formEdit,
  statusEdit,
  setFormEdit,
  data,
  dataPersonalInfo,
  setDataPersonalInfo,
}) => {
  const [showMore, setShowMore] = useState(true);
  const [instanceForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [dataEdit, setDataEdit] = useState({
    name: null,
    email: null,
    location: null,
    phone: null,
    linkedin: null,
    summary: null,
  });
  const [dataEditDouble, setDataEditDouble] = useState({
    name: null,
    email: null,
    location: null,
    phone: null,
    linkedin: null,
    summary: null,
  });
  const [dataEditClick, setDataEditClick] = useState({
    name: false,
    email: false,
    location: false,
    phone: false,
    linkedin: false,
    summary: false,
  });
  const { TextArea } = Input;
  useEffect(() => {
    if (statusEdit) {
      setShowMore(true);
    } else {
    }
  }, [statusEdit]);

  useEffect(() => {
    setDataEditDouble({
      ...dataEditDouble,
      name: dataPersonalInfo.name,
      email: dataPersonalInfo.email,
      location: dataPersonalInfo.location,
      phone: dataPersonalInfo.phone,
      linkedin: dataPersonalInfo.linkedin,
      summary: dataPersonalInfo.summary,
    });
  }, [dataEditClick]);

  const { hasPermission } = useAccessControl();
  const isAllowedToUpdatePersonalInfo = hasPermission(
    RESUME_PERSONAL_INFO_UPDATE
  );

  useEffect(() => {
    if (formEdit?.personal) {
      setDataEdit({
        ...dataEdit,
        name: data?.name,
        email: data?.email,
        location: data?.location,
        phone: data?.phone,
        linkedin: data?.linkedin,
        summary: data?.summary,
      });
      instanceForm.setFieldsValue({
        name: data?.name,
        email: data?.email,
        location: data?.location,
        phone: data?.phone,
        linkedin: data?.linkedin,
        summary: data?.summary,
      });
    } else {
    }
  }, [formEdit]);

  const onFinish = (values) => {
    let dataSend = {
      resume_id: data.id,
      name: values.name,
      telp: values.phone,
      email: values.email,
      location: values.location,
      summary: values.summary,
      linkedin: values.linkedin,
    };
    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateResumePersonalInfo`, {
      method: `PUT`,
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataSend),
    })
      .then((res) => res.json())
      .then((response) => {
        if (response.success) {
          setDataPersonalInfo({
            ...dataPersonalInfo,
            name: values.name,
            phone: values.phone,
            email: values.email,
            location: values.location,
            summary: values.summary,
            linkedin: values.linkedin,
          });
          setFormEdit({
            ...formEdit,
            personal: false,
          });
          notification.success({
            message: response.message,
            duration: 3,
          });
        } else {
          notification.error({
            message: response.message,
            duration: 3,
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: `Gagal update Personal Info. ${err.response}`,
          duration: 3,
        });
      })
      .finally(() => setLoading(false));
  };

  const handleUpdateSection = () => {
    onFinish(dataEditDouble);
    clearEdit();
  };

  const clearEdit = () => {
    setDataEditDouble({
      ...dataEditDouble,
      name: null,
      email: null,
      location: null,
      phone: null,
      linkedin: null,
      summary: null,
    });

    setDataEditClick({
      ...dataEditClick,
      name: false,
      email: false,
      location: false,
      phone: false,
      linkedin: false,
      summary: false,
    });
  };

  const handleEdit = () => {
    setFormEdit({
      ...formEdit,
      personal: true,
    });
    clearEdit();
  };

  return (
    <div
      className={
        "border border-b-0 border-[#E6E6E6] rounded-t-[10px] bg-white w-full py-4 px-5 "
      }
    >
      <div className={"flex justify-between"}>
        <div
          onClick={() => setShowMore(!showMore)}
          className={"flex gap-1.5 items-center hover:cursor-pointer"}
        >
          <p className={"text-[#4D4D4D] text-[16px] leading-6 font-bold"}>
            Personal Info (1/8)
          </p>
          {showMore ? (
            <MdChevronDown className="w-[14px] h-[14px]" />
          ) : (
            <MdChevronUp className="w-[14px] h-[14px]" />
          )}
        </div>
        {formEdit?.personal == false && isAllowedToUpdatePersonalInfo && (
          <div className={"hover:cursor-pointer"} onClick={() => handleEdit()}>
            <EditCvIconSvg />
          </div>
        )}
      </div>
      {showMore &&
        (formEdit?.personal ? (
          <div className={"flex flex-col gap-2 mt-4"}>
            <Form layout="vertical" form={instanceForm} onFinish={onFinish}>
              <div className={"flex gap-2"}>
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <Form.Item
                    label="Name"
                    name={"name"}
                    initialValue={dataEdit?.name}
                    className="col-span-2"
                    rules={[
                      {
                        required: true,
                        message: "Name is required",
                      },
                    ]}
                  >
                    <Input
                      defaultValue={dataEdit?.name}
                      placeholder="Input name"
                    />
                  </Form.Item>
                </div>
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <Form.Item
                    label="Email"
                    name={"email"}
                    className="col-span-2"
                    rules={[
                      {
                        required: true,
                        message: "Email is required",
                      },
                    ]}
                  >
                    <Input placeholder="Input email" />
                  </Form.Item>
                </div>
              </div>
              <div className={"flex gap-2"}>
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <Form.Item
                    label="Phone"
                    name={"phone"}
                    className="col-span-2"
                    rules={[
                      {
                        required: true,
                        message: "Phone is required",
                      },
                      {
                        pattern: /^\d+$/,
                        message: "Phone must be numeric",
                      },
                    ]}
                  >
                    <Input placeholder="Input Phone" />
                  </Form.Item>
                </div>
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <Form.Item
                    label="Location"
                    name={"location"}
                    className="col-span-2"
                    rules={[
                      {
                        required: true,
                        message: "Location is required",
                      },
                    ]}
                  >
                    <Input placeholder="Input location" />
                  </Form.Item>
                </div>
              </div>
              <div className={"flex gap-2"}>
                <div className={"w-1/2"}>
                  <Form.Item
                    label="LinkedIn"
                    name={"linkedin"}
                    className="col-span-2"
                    // rules={[
                    //   {
                    //     required: true,
                    //     message: "LinkedIn is required",
                    //   },
                    // ]}
                  >
                    <Input placeholder="Input linkedIn" />
                  </Form.Item>
                </div>
              </div>
              <div className={"flex gap-2"}>
                <div className={"w-full"}>
                  <Form.Item
                    label="Summary"
                    name={"summary"}
                    className="col-span-2"
                    // rules={[
                    //   {
                    //     required: true,
                    //     message: "Summary is required",
                    //   },
                    // ]}
                  >
                    <TextArea rows={5} placeholder="Input Summary" />
                  </Form.Item>
                </div>
              </div>
              {formEdit?.personal && isAllowedToUpdatePersonalInfo && (
                <div className={"flex justify-end"}>
                  <Space>
                    <Button
                      onClick={() =>
                        setFormEdit({
                          ...formEdit,
                          personal: false,
                        })
                      }
                    >
                      Cancel
                    </Button>
                    <Button loading={loading} htmlType="submit" type="primary">
                      Save
                    </Button>
                  </Space>
                </div>
              )}
            </Form>
          </div>
        ) : (
          <div className={"flex flex-col gap-2 mt-4"}>
            <div className={"flex gap-2"}>
              {dataEditClick.name ? (
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <p
                    className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                  >
                    Name
                  </p>
                  <div className="flex flex-row space-x-4">
                    <Input
                      placeholder="Input Name"
                      value={dataEditDouble.name}
                      onChange={(e) => {
                        let input = e.target.value;
                        setDataEditDouble((prev) => ({
                          ...prev,
                          name: input,
                        }));
                      }}
                    ></Input>
                    <button
                      onClick={() => {
                        if (data.id) {
                          handleUpdateSection();
                        }
                        // clearDataUpdate();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <CheckIconSvg size={24} color={"#35763B"} />
                    </button>
                    <button
                      onClick={() => {
                        clearEdit();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <XIconSvg size={24} color={"#BF4A40"} />
                    </button>
                  </div>
                </div>
              ) : (
                <InformationColumnEdit
                  label={"Name"}
                  value={data?.name}
                  bold={true}
                  dataEdit={dataEditClick}
                  setDataEdit={setDataEditClick}
                />
              )}
              {dataEditClick.email ? (
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <p
                    className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                  >
                    Email
                  </p>
                  <div className="flex flex-row space-x-4">
                    <Input
                      placeholder="Input Email"
                      value={dataEditDouble.email}
                      onChange={(e) => {
                        let input = e.target.value;
                        setDataEditDouble((prev) => ({
                          ...prev,
                          email: input,
                        }));
                      }}
                    ></Input>
                    <button
                      onClick={() => {
                        if (data.id) {
                          handleUpdateSection();
                        }
                        // clearDataUpdate();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <CheckIconSvg size={24} color={"#35763B"} />
                    </button>
                    <button
                      onClick={() => {
                        clearEdit();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <XIconSvg size={24} color={"#BF4A40"} />
                    </button>
                  </div>
                </div>
              ) : (
                <InformationColumnEdit
                  label={"Email"}
                  value={data?.email || "-"}
                  bold={false}
                  dataEdit={dataEditClick}
                  setDataEdit={setDataEditClick}
                />
              )}
            </div>
            <div className={"flex gap-2"}>
              {dataEditClick.phone ? (
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <p
                    className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                  >
                    Phone
                  </p>
                  <div className="flex flex-row space-x-4">
                    <Input
                      placeholder="Input Phone"
                      value={dataEditDouble.phone}
                      onChange={(e) => {
                        let input = e.target.value;
                        setDataEditDouble((prev) => ({
                          ...prev,
                          phone: input,
                        }));
                      }}
                    ></Input>
                    <button
                      onClick={() => {
                        if (data.id) {
                          handleUpdateSection();
                        }
                        // clearDataUpdate();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <CheckIconSvg size={24} color={"#35763B"} />
                    </button>
                    <button
                      onClick={() => {
                        clearEdit();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <XIconSvg size={24} color={"#BF4A40"} />
                    </button>
                  </div>
                </div>
              ) : (
                <InformationColumnEdit
                  label={"Phone"}
                  value={data?.phone || "-"}
                  bold={false}
                  dataEdit={dataEditClick}
                  setDataEdit={setDataEditClick}
                />
              )}
              {dataEditClick.location ? (
                <div className={"flex flex-col gap-2 w-1/2"}>
                  <p
                    className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                  >
                    Location
                  </p>
                  <div className="flex flex-row space-x-4">
                    <Input
                      placeholder="Input Location"
                      value={dataEditDouble.location}
                      onChange={(e) => {
                        let input = e.target.value;
                        setDataEditDouble((prev) => ({
                          ...prev,
                          location: input,
                        }));
                      }}
                    ></Input>
                    <button
                      onClick={() => {
                        if (data.id) {
                          handleUpdateSection();
                        }
                        // clearDataUpdate();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <CheckIconSvg size={24} color={"#35763B"} />
                    </button>
                    <button
                      onClick={() => {
                        clearEdit();
                      }}
                      className="bg-transparent hover:opacity-75"
                    >
                      <XIconSvg size={24} color={"#BF4A40"} />
                    </button>
                  </div>
                </div>
              ) : (
                <InformationColumnEdit
                  label={"Location"}
                  value={data?.location || "-"}
                  bold={false}
                  dataEdit={dataEditClick}
                  setDataEdit={setDataEditClick}
                />
              )}
            </div>
            {dataEditClick.linkedin ? (
              <div className={"flex flex-col gap-2 w-full"}>
                <p
                  className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                >
                  LinkedIn
                </p>
                <div className="flex flex-row space-x-4">
                  <Input
                    placeholder="Input LinkedIn"
                    value={dataEditDouble.linkedin}
                    onChange={(e) => {
                      let input = e.target.value;
                      setDataEditDouble((prev) => ({
                        ...prev,
                        linkedin: input,
                      }));
                    }}
                  ></Input>
                  <button
                    onClick={() => {
                      if (data.id) {
                        handleUpdateSection();
                      }
                      // clearDataUpdate();
                    }}
                    className="bg-transparent hover:opacity-75"
                  >
                    <CheckIconSvg size={24} color={"#35763B"} />
                  </button>
                  <button
                    onClick={() => {
                      clearEdit();
                    }}
                    className="bg-transparent hover:opacity-75"
                  >
                    <XIconSvg size={24} color={"#BF4A40"} />
                  </button>
                </div>
              </div>
            ) : (
              <InformationColumnEdit
                label={"LinkedIn"}
                full={true}
                value={"linkedin.com/" + data?.linkedin}
                bold={false}
                dataEdit={dataEditClick}
                setDataEdit={setDataEditClick}
              />
            )}
            {dataEditClick.summary ? (
              <div className={"flex flex-col gap-2 w-full"}>
                <p
                  className={`text-[#4D4D4D] text-[13px] leading-6 "font-normal"
                    } `}
                >
                  Summary
                </p>
                <div className="flex">
                  <TextArea
                    rows={5}
                    placeholder="Input Summary"
                    value={dataEditDouble.summary}
                    onChange={(e) => {
                      let input = e.target.value;
                      setDataEditDouble((prev) => ({
                        ...prev,
                        summary: input,
                      }));
                    }}
                  ></TextArea>
                </div>
                <div className={"flex flex-row justify-end"}>
                  <button
                    onClick={() => {
                      if (data.id) {
                        handleUpdateSection();
                      }
                      // clearDataUpdate();
                    }}
                    className="bg-transparent hover:opacity-75"
                  >
                    <CheckIconSvg size={24} color={"#35763B"} />
                  </button>
                  <button
                    onClick={() => {
                      clearEdit();
                    }}
                    className="bg-transparent hover:opacity-75"
                  >
                    <XIconSvg size={24} color={"#BF4A40"} />
                  </button>
                </div>
              </div>
            ) : (
              <InformationColumnEdit
                label={"Summary"}
                full={true}
                value={data?.summary || "-"}
                bold={false}
                dataEdit={dataEditClick}
                setDataEdit={setDataEditClick}
              />
            )}
          </div>
        ))}
    </div>
  );
};

export default PersonalInfoCard;
