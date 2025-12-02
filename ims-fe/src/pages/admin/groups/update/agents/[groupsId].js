import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  Radio,
  Row,
  Select,
  notification,
} from "antd";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Sticky from "wil-react-sticky";

import { AccessControl } from "components/features/AccessControl";

import { useAccessControl } from "contexts/access-control";

import { AGENT_GROUPS_GET, AGENT_GROUP_UPDATE, USERS_GET } from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Layout from "../../../../../components/layout-dashboard-management";
import st from "../../../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

function GroupsAgentsDetail({
  initProps,
  dataProfile,
  dataListAccount,
  dataDetailGroup,
  sidemenu,
}) {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToGetAgentsGroup = hasPermission(AGENT_GROUPS_GET);
  const isAllowedToUpdateAgentGroup = hasPermission(AGENT_GROUP_UPDATE);
  const isAllowedToShowAgentList = hasPermission(USERS_GET);

  const rt = useRouter();

  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);
  pathArr.splice(2, 2);
  pathArr[pathArr.length - 1] = "Edit Agents Group";
  const { originPath } = rt.query;
  const [instanceForm] = Form.useForm();
  const [loadingbtn, setLoadingbtn] = useState(false);

  const [editgroup, setEditgroup] = useState(() => {
    return {
      id: isAllowedToGetAgentsGroup
        ? dataDetailGroup.data.group_detail.id
        : null,
      name: isAllowedToGetAgentsGroup
        ? dataDetailGroup.data.group_detail.name
        : "",
      description: isAllowedToGetAgentsGroup
        ? dataDetailGroup.data.group_detail.description
        : "",
      group_head: isAllowedToGetAgentsGroup
        ? dataDetailGroup.data.group_detail.group_head
        : null,
      user_ids: isAllowedToGetAgentsGroup
        ? dataDetailGroup.data.group_user
        : null,
    };
  });
  const onChangeEditGroup = (e) => {
    var val = e.target.value;
    setEditgroup({
      ...editgroup,
      [e.target.name]: val,
    });
  };
  const onChangeEditGroupHeadGroup = (value) => {
    setEditgroup({
      ...editgroup,
      ["group_head"]: value,
    });
  };
  const handleChangeEditAgent = (value) => {
    setEditgroup({
      ...editgroup,
      ["user_ids"]: value,
    });
  };
  const handleEditGroup = () => {
    setLoadingbtn(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/updateAgentGroup`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(tok),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editgroup),
    })
      .then((res) => res.json())
      .then((res2) => {
        setLoadingbtn(false);
        if (res2.success) {
          notification["success"]({
            message: res2.message,
            duration: 3,
          });
          setTimeout(() => {
            rt.push(
              `/admin/groups/update/agents/${dataDetailGroup.data.group_detail.id}`
            );
          }, 100);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };
  //------------------------------------------

  //----------------radio button--------------
  const [value, setValue] = useState(1);
  const onChange = (e) => {
    setValue(e.target.value);
  };
  //------------------------------------------

  //------------populate list account-------------
  const dataDD = isAllowedToShowAgentList
    ? dataListAccount.data.map((doc, idx) => {
        return {
          value: doc.id,
          label: doc.name,
        };
      })
    : [];

  //----------------------------------------------
  const { TextArea } = Input;

  useEffect(() => {
    if (!isAllowedToGetAgentsGroup) {
      permissionWarningNotification("Mendapatkan", "Detail Agent Group");
    }
  }, [isAllowedToGetAgentsGroup]);

  return (
    <Layout
      tok={tok}
      dataProfile={dataProfile}
      pathArr={pathArr}
      sidemenu={sidemenu}
      dataDetailGroup={dataDetailGroup}
      originPath={originPath}
      st={st}
    >
      <>
        <div
          className="w-full h-auto grid grid-cols-1 md:grid-cols-4"
          id="formAgentsWrapper"
        >
          <div className="col-span-1 md:col-span-4">
            <Sticky containerSelectorFocus="#formAgentsWrapper">
              <div className="flex justify-between p-4 border-gray-400 border-t border-b bg-white mb-8">
                <h1 className="font-semibold text-base w-auto">
                  Edit Group Agents
                </h1>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => rt.back()}
                    type="default"
                    size="middle"
                  >
                    Cancel
                  </Button>
                  {
                    // [137].every((curr) => dataProfile.data.registered_feature.includes(curr)) &&
                    <Button
                      type="primary"
                      disabled={
                        !isAllowedToUpdateAgentGroup &&
                        !isAllowedToGetAgentsGroup
                      }
                      size="middle"
                      onClick={instanceForm.submit}
                      loading={loadingbtn}
                    >
                      Save
                    </Button>
                  }
                </div>
              </div>
            </Sticky>
          </div>
          <AccessControl hasPermission={AGENT_GROUPS_GET}>
            <Form
              layout="vertical"
              onFinish={handleEditGroup}
              style={{ display: "contents" }}
              form={instanceForm}
            >
              <div className=" col-span-1 md:col-span-3 flex flex-col">
                {/* <div className="w-120 h-auto p-0 "> */}
                <div className="pb-4 md:mb-0 ">
                  <Form.Item
                    name="name"
                    style={{ marginRight: `1rem` }}
                    label="Group Name"
                    rules={[
                      {
                        required: true,
                        message: "Nama grup harus diisi",
                      },
                    ]}
                    initialValue={editgroup.name}
                  >
                    {
                      // [137].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                      <Input
                        placeholder="Group Name"
                        name={`name`}
                        onChange={onChangeEditGroup}
                      ></Input>
                    }
                  </Form.Item>
                </div>

                <div className="pb-4 md:mb-0">
                  <Form.Item
                    name="description"
                    style={{ marginRight: `1rem` }}
                    label="Group Description"
                    rules={[
                      {
                        required: true,
                        message: "Deskripsi grup harus diisi",
                      },
                    ]}
                    initialValue={editgroup.description}
                  >
                    {
                      // [137].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                      <TextArea
                        placeholder="Group Description"
                        rows={2}
                        name={`description`}
                        onChange={onChangeEditGroup}
                      />
                    }
                  </Form.Item>
                </div>

                <div className="pb-4 md:mb-0 ">
                  <Form.Item
                    name="group_head"
                    style={{ marginRight: `1rem` }}
                    label="Group Head"
                    rules={[
                      {
                        required: true,
                        message: "Ketua grup harus diisi",
                      },
                    ]}
                    initialValue={editgroup.group_head}
                  >
                    {
                      // [137].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                      <Select
                        showSearch
                        placeholder="Add Group Head"
                        name={`group_head`}
                        showArrow
                        options={dataDD}
                        optionFilterProp="label"
                        onChange={onChangeEditGroupHeadGroup}
                        style={{ width: "100%", lineHeight: "2.4" }}
                      />
                    }
                  </Form.Item>
                </div>

                {/* </div> */}
                <Divider
                  style={{ borderTop: "1px solid rgba(0, 0, 0, 0.2)" }}
                />
                {
                  // [137].every((curr) => dataProfile.data.registered_feature.includes(curr)) ?
                  <>
                    <h1 className="font-semibold text-base w-auto py-2">
                      Agents
                    </h1>
                    <div className="border-gray-300 md:px-4 px-0 py-4 mb-5 border bg-white w-full h-auto ">
                      <Radio.Group
                        className="flex flex-col md:flex-row mb-4"
                        row
                        onChange={onChange}
                        value={value}
                      >
                        <Radio className="flex-initial font-bold " value={1}>
                          Add as a Member
                          <p
                            className="whitespace-normal font-normal"
                            style={{ width: "min-content", minWidth: "15rem" }}
                          >
                            Members can be assigned tickets, tasks and other
                            items that belong to this group.
                          </p>
                        </Radio>
                        <Radio
                          disabled
                          className="flex-initial font-bold"
                          value={2}
                        >
                          Add as an Observer
                          <p
                            className="whitespace-normal font-normal"
                            style={{ width: "min-content", minWidth: "15rem" }}
                          >
                            Members can be assigned tickets, tasks and other
                            items that belong to this group.
                          </p>
                        </Radio>
                      </Radio.Group>
                      <Row>
                        <Col flex="auto">
                          <Select
                            placeholder="Add an Agent"
                            showArrow
                            mode="multiple"
                            optionFilterProp="label"
                            onChange={handleChangeEditAgent}
                            defaultValue={editgroup.user_ids}
                            options={dataDD}
                            style={{
                              width: "100%",
                              padding: "0 5px",
                              lineHeight: "2.4",
                            }}
                          />
                        </Col>
                      </Row>
                    </div>
                  </>
                }
              </div>
            </Form>
          </AccessControl>
          <div className={`${st.grupdesc} flex flex-col space-y-3 px-4`}></div>
        </div>
      </>
    </Layout>
  );
}

export async function getServerSideProps({ req, res, params }) {
  var initProps = {};
  const groupsid = params.groupsId;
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

  //get detail profil yang login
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

  // if (![136, 137].every((curr) => dataProfile.data.registered_feature.includes(curr))) {
  //     res.writeHead(302, { Location: '/dashboard/admin' })
  //     res.end()
  // }

  //get data detail group
  const resourcesGetDetailGroup = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/getAgentGroup?id=${groupsid}`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    }
  );
  const resjsonGetDetailGroup = await resourcesGetDetailGroup.json();
  const dataDetailGroup = resjsonGetDetailGroup;

  //get data list akun
  const resourcesLA = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/getFilterUsers?type=${1}`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
    }
  );
  const resjsonLA = await resourcesLA.json();
  const dataListAccount = resjsonLA;

  return {
    props: {
      initProps,
      dataProfile,
      dataListAccount,
      dataDetailGroup,
      sidemenu: "63",
    },
  };
}

export default GroupsAgentsDetail;
