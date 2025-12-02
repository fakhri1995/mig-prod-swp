import { DeleteOutlined } from "@ant-design/icons";
import { CalendarOutlined, PlusSquareTwoTone } from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Collapse,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Select,
  Spin,
  Timeline,
  TreeSelect,
  notification,
} from "antd";
import Modal from "antd/lib/modal/Modal";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Sticky from "wil-react-sticky";

import { AccessControl } from "components/features/AccessControl";
import { CreateConfigurationPart } from "components/screen/models/CreateConfigurationPart";

import { useAccessControl } from "contexts/access-control";

import {
  ASSETS_GET,
  ASSET_GET,
  MANUFACTURERS_GET,
  MANUFACTURER_ADD,
  MODEL_ADD,
} from "lib/features";
import { permissionWarningNotification } from "lib/helper";

import Layout from "../../../../components/layout-dashboard-management";
import st from "../../../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

const ModelsCreate = ({ sidemenu, dataProfile, initProps }) => {
  //1.Init
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();
  if (isAccessControlPending) {
    return null;
  }
  const isAllowedToAddModel = hasPermission(MODEL_ADD);
  const isAllowedToGetAsset = hasPermission(ASSET_GET);
  const isAllowedToGetAssetList = hasPermission(ASSETS_GET);
  const isAllowedToAddManufacturer = hasPermission(MANUFACTURER_ADD);
  const isAllowedToGetManufacturers = hasPermission(MANUFACTURERS_GET);

  useEffect(() => {
    if (!isAllowedToAddModel) {
      permissionWarningNotification("Menambahkan", "Model");
    }
  }, [isAllowedToAddModel]);

  const rt = useRouter();
  var pathArr = rt.pathname.split("/").slice(1);
  pathArr.splice(3, 1);
  pathArr[pathArr.length - 1] = "Tambah Model";
  const [instanceForm] = Form.useForm();
  const [instanceForm2] = Form.useForm();
  const { Panel } = Collapse;

  //2.Helper functions
  const renderChildPartModel = (item) => {
    return item.map((doc, idx) => {
      return <Children doc={doc}></Children>;
    });
  };

  const Children = ({ doc }) => {
    return (
      <Timeline.Item>
        <Collapse accordion>
          {
            <Panel header={doc.name}>
              <div className="flex flex-col p-3">
                {/* <div className="flex flex-col mb-5">
                                    <h1 className="font-semibold mb-1">Quantity <span className="judulsn"></span></h1>
                                    <div className="rounded bg-gray-200 w-full flex items-center my-auto h-12 px-2">
                                        <p className="mb-0 text-sm">{doc.quantity}</p>
                                    </div>
                                </div> */}
                {doc.model_columns.map((docmc2, idx) => {
                  var default2 = {};
                  if (
                    docmc2.data_type === "dropdown" ||
                    docmc2.data_type === "checkbox"
                  ) {
                    default2 = JSON.parse(docmc2.default);
                  }
                  return (
                    <div className="flex flex-col mb-5">
                      <h1 className="font-semibold mb-1">
                        {docmc2.name}{" "}
                        {docmc2.required ? (
                          <span className="judulsn"></span>
                        ) : null}{" "}
                        <span className="text-gray-400">
                          (
                          {docmc2.data_type === "single"
                            ? "Single Textbox"
                            : docmc2.data_type.charAt(0).toUpperCase() +
                              docmc2.data_type.slice(1)}
                          {docmc2.data_type === "paragraph" && ` Text`})
                        </span>
                      </h1>
                      <div className="w-full flex items-center my-auto px-2">
                        {docmc2.data_type === "dropdown" ||
                        docmc2.data_type === "checkbox" ||
                        docmc2.data_type === "date" ||
                        docmc2.data_type === "paragraph" ? (
                          <>
                            {docmc2.data_type === "dropdown" && (
                              <Select
                                disabled
                                style={{
                                  width: `100%`,
                                  backgroundColor: `rgba(229, 231, 235,1)`,
                                  color: `rgba(229, 231, 235,1)`,
                                }}
                              >
                                {default2.opsi.map((doc2, idx2) => (
                                  <Select.Option disabled value={idx2}>
                                    {doc2}
                                  </Select.Option>
                                ))}
                              </Select>
                            )}
                            {docmc2.data_type === "checkbox" && (
                              <div className="w-full flex flex-col">
                                {default2.opsi.map((doc3, idx3) => (
                                  <div className="flex mb-1">
                                    <Checkbox
                                      disabled
                                      style={{
                                        marginRight: `0.5rem`,
                                      }}
                                    ></Checkbox>
                                    <p className="mb-0">{doc3}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                            {docmc2.data_type === "date" && (
                              <div className="flex w-full items-center justify-between rounded bg-gray-100 h-10 px-3">
                                <p className="mb-0">{docmc2.default}</p>
                                <div>
                                  <CalendarOutlined></CalendarOutlined>
                                </div>
                              </div>
                            )}
                            {docmc2.data_type === "paragraph" && (
                              <div className="flex h-20 rounded border bg-gray-100 w-full px-3">
                                {docmc2.default}
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="rounded border bg-gray-100 flex items-center w-full h-10 px-3">
                            {docmc2.default}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {doc.model_parts.length > 0 &&
                  renderChildPartModel(doc.model_parts)}
              </div>
              <style jsx>
                {`
                                                        .judulassettype::before{
                                                            content: '*';
                                                            color: red;
                                                        }
                                                        .judulsn::before{
                                                            content: '*';
                                                            color: red;
                                                        }
                                                    `}
              </style>
            </Panel>
          }
        </Collapse>
      </Timeline.Item>
    );
  };

  //2.useState
  const [newdata, setnewdata] = useState({
    asset_id: "",
    name: "",
    sku: "",
    description: "",
    manufacturer_id: null,
    required_sn: false,
    is_consumable: false,
    model_columns: [],
    model_parts: [],
  });
  const [newdata2, setnewdata2] = useState({
    asset_id: "",
    name: "",
    sku: "",
    description: "",
    manufacturer_id: "",
    required_sn: false,
    is_consumable: false,
    model_columns: [],
    model_parts: [],
  });
  const [assetdata, setassetdata] = useState([]);
  const [manufdata, setmanufdata] = useState([]);
  const [modeldata, setmodeldata] = useState([]);
  const [fielddata, setfielddata] = useState([]);
  const [fielddata2, setfielddata2] = useState([]);
  const [fielddataa, setfielddataa] = useState([]);
  const [fielddataa2, setfielddataa2] = useState([]);
  // const [modelpartfielddata, setmodelpartfielddata] = useState([]);
  const [currentfield, setcurrentfield] = useState({
    name: "",
    data_type: "",
    default: "single",
    required: false,
  });
  const [currentfield2, setcurrentfield2] = useState({
    name: "",
    data_type: "",
    default: "single",
    required: false,
  });
  const [currentidmodel, setcurrentidmodel] = useState("");
  const [addedfield, setaddedfield] = useState([]);
  const [addedfield1, setaddedfield1] = useState([]);
  const [addedfield2, setaddedfield2] = useState([]);
  const [addedfield3, setaddedfield3] = useState([]);
  const [addedfieldidx, setaddedfieldidx] = useState(-1);
  const [addedfieldtrigger, setaddedfieldtrigger] = useState(false);
  const [addedfieldidx1, setaddedfieldidx1] = useState(-1);
  const [addedfieldtrigger1, setaddedfieldtrigger1] = useState(false);
  const [addedfieldidx2, setaddedfieldidx2] = useState(-1);
  const [addedfieldtrigger2, setaddedfieldtrigger2] = useState(false);
  const [addedfieldidx3, setaddedfieldidx3] = useState(-1);
  const [addedfieldtrigger3, setaddedfieldtrigger3] = useState(false);
  const [loadingcreate, setloadingcreate] = useState(false);
  const [loadingcreatemodel, setloadingcreatemodel] = useState(false);
  // const [loadinggetmodel, setloadinggetmodel] = useState(false);
  const [praloading, setpraloading] = useState(true);
  const [loadingspec, setloadingspec] = useState(false);
  const [loadingspec2, setloadingspec2] = useState(false);
  const [currentdropdown2, setcurrentdropdown2] = useState(["", ""]);
  const [currentdropdownn2, setcurrentdropdownn2] = useState(["", ""]);
  const [currentcheckeddropdown2, setcurrentcheckeddropdown2] = useState("");
  const [currentcheckeddropdownn2, setcurrentcheckeddropdownn2] = useState("");
  const [valuedropdowntrigger, setvaluedropdowntrigger] = useState(false);
  const [valuedropdowntrigger1, setvaluedropdowntrigger1] = useState(false);
  const [valuedropdowntrigger2, setvaluedropdowntrigger2] = useState(false);
  const [valuedropdowntrigger3, setvaluedropdowntrigger3] = useState(false);
  const [idxdropdowntrigger, setidxdropdowntrigger] = useState(-1);
  const [idxdropdowntrigger1, setidxdropdowntrigger1] = useState(-1);
  const [idxdropdowntrigger2, setidxdropdowntrigger2] = useState(-1);
  const [idxdropdowntrigger3, setidxdropdowntrigger3] = useState(-1);
  const [concatfieldtrigger, setconcatfieldtrigger] = useState(false);
  const [concatfieldtrigger2, setconcatfieldtrigger2] = useState(false);
  // const [editpart, seteditpart] = useState(false);
  const [modalcreatemodel, setmodalcreatemodel] = useState(false);
  const [newdatatrigger, setnewdatatrigger] = useState(false);
  const [newdatatrigger2, setnewdatatrigger2] = useState(false);
  const [modeltrigger, setmodeltrigger] = useState(false);
  const [concatparttrigger, setconcatparttrigger] = useState(false);
  const [concatpartvalue, setconcatpartvalue] = useState(-1);
  const [assettypecode, setassettypecode] = useState("");
  const [assettypecode2, setassettypecode2] = useState("");
  const [disabledtambah, setdisabledtambah] = useState(false);
  const [disabledtambah2, setdisabledtambah2] = useState(false);
  const [disabledaddfield, setdisabledaddfield] = useState(true);
  const [disabledaddfield2, setdisabledaddfield2] = useState(false);
  const [disabledaddpart, setdisabledaddpart] = useState(true);
  const [pointevent, setpointevent] = useState("");
  const [pointevent2, setpointevent2] = useState("");
  const [cd2, setcd2] = useState(["", ""]);
  const [cdidx, setcdidx] = useState(-1);
  const [cdtrigger, setcdtrigger] = useState(false);
  const [cd2part, setcd2part] = useState(["", ""]);
  const [cdpartidx, setcdpartidx] = useState(-1);
  const [cdparttrigger, setcdparttrigger] = useState(false);
  // const [fetchingpart, setfetchingpart] = useState(false);
  //create manufacturer
  const [modalmanuf, setmodalmanuf] = useState(false);
  const [loadingmanuf, setloadingmanuf] = useState(false);
  const [disabledmanuf, setdisabledmanuf] = useState(true);
  const [triggermanuf, settriggermanuf] = useState(-1);
  const [datamanuf, setdatamanuf] = useState({
    name: "",
  });

  //3.onChange
  const onClickAddField = () => {
    setfielddata2([
      ...fielddata2,
      {
        name: "",
        data_type: "",
        default: "",
        required: false,
      },
    ]);
    setcurrentfield({
      name: "",
      data_type: "",
      default: "",
      required: false,
    });
    setcurrentdropdown2(["", ""]);
    setcd2(["", ""]);
    setcurrentcheckeddropdown2([]);
    setdisabledtambah(true);
    setdisabledaddfield(true);
    setpointevent("pointer-events-none");
  };
  const onClickAddField2 = () => {
    setfielddataa2([
      ...fielddataa2,
      {
        name: "",
        data_type: "",
        default: "",
        required: false,
      },
    ]);
    setcurrentfield2({
      name: "",
      data_type: "",
      default: "",
      required: false,
    });
    setcurrentdropdownn2(["", ""]);
    setcd2part(["", ""]);
    setcurrentcheckeddropdownn2([]);
    setdisabledtambah2(true);
    setdisabledaddfield2(true);
    setpointevent2("pointer-events-none");
  };
  const onClickSelectAsset = (id) => {
    setnewdata({ ...newdata, asset_id: Number(id) });
    setloadingspec(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAsset?id=${id}`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        var temp = [];
        if (res2.success) {
          temp = res2.data.asset_columns.map((doc, idx) => {
            if (doc.data_type === "dropdown" || doc.data_type === "checkbox") {
              return {
                ...doc,
                default: JSON.parse(doc.default),
              };
            } else {
              return { ...doc };
            }
          });
          setfielddata(temp);
          var bool = [];
          for (var i = 0; i < temp.length; i++) {
            bool.push(true);
          }
          setaddedfield1(bool);
          const newfieldmap = newdata.model_columns.filter(
            (docnewfield) => typeof docnewfield.id === "undefined"
          );
          setnewdata({
            ...newdata,
            model_columns: temp.concat(newfieldmap),
            required_sn: res2.data.required_sn,
            asset_id: res2.data.id,
            is_consumable: Boolean(res2.data.is_consumable),
          });
          setassettypecode(res2.data.id);
          // setnewdatatrigger(prev => !prev)
          setloadingspec(false);
          setdisabledaddfield(false);
          setdisabledaddpart(false);
        } else {
          temp = [];
          setfielddata(temp);
          const newfieldmap = newdata.model_columns.filter(
            (docnewfield) => typeof docnewfield.id === "undefined"
          );
          setnewdata({
            ...newdata,
            model_columns: temp.concat(newfieldmap),
            required_sn: false,
            asset_id: 0,
          });
          setloadingspec(false);
        }
      });
  };
  const onClickSelectAsset2 = (id) => {
    setloadingspec2(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAsset?id=${id}`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        var temp = [];
        if (res2.success) {
          temp = res2.data.asset_columns.map((doc, idx) => {
            if (doc.data_type === "dropdown" || doc.data_type === "checkbox") {
              return {
                ...doc,
                default: JSON.parse(doc.default),
              };
            } else {
              return { ...doc };
            }
          });
          var bool = [];
          for (var i = 0; i < temp.length; i++) {
            bool.push(true);
          }
          setaddedfield3(bool);
          setfielddataa(temp);
          const newfieldmap = newdata2.model_columns.filter(
            (docnewfield) => typeof docnewfield.id === "undefined"
          );
          setnewdata2({
            ...newdata2,
            required_sn: res2.data.required_sn,
            asset_id: res2.data.id,
            model_columns: temp.concat(newfieldmap),
            is_consumable: Boolean(res2.data.is_consumable),
          });
          setassettypecode2(res2.data.id);
          setloadingspec2(false);
          setdisabledaddfield2(false);
        } else {
          temp = [];
          const newfieldmap = newdata2.model_columns.filter(
            (docnewfield) => typeof docnewfield.id === "undefined"
          );
          setnewdata2({
            ...newdata2,
            model_columns: temp.concat(newfieldmap),
            required_sn: false,
            asset_id: 0,
          });
          setfielddataa(temp);
          setloadingspec2(false);
        }
      });
  };

  //4.handle
  /** Handler modal utama */
  const handleCreateModel = () => {
    var t = {};
    for (var prop in newdata) {
      if (prop === "model_columns") {
        t[prop] = newdata[prop].map((doc, idx) => {
          if (doc.data_type === "dropdown" || doc.data_type === "checkbox") {
            return {
              ...doc,
              default: JSON.stringify(doc.default),
            };
          } else {
            return { ...doc };
          }
        });
      } else if (prop === "asset_id") {
        t[prop] = Number(assettypecode);
      } else {
        t[prop] = newdata[prop];
      }
    }
    setloadingcreate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addModel`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(t),
    })
      .then((res) => res.json())
      .then((res2) => {
        setloadingcreate(false);
        if (res2.success) {
          notification["success"]({
            message: "Model berhasil ditambahkan",
            duration: 3,
          });
          setTimeout(() => {
            setmodalcreatemodel(false);
            rt.push(`/admin/models/detail/${res2.id}`);
          }, 500);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };

  /** Handler pop over modal untuk "Form Tambah Model" */
  const handleCreateModelinModel = () => {
    var t = {};
    for (var prop in newdata2) {
      if (prop === "model_columns") {
        t[prop] = newdata2[prop].map((doc, idx) => {
          if (doc.data_type === "dropdown" || doc.data_type === "checkbox") {
            return {
              ...doc,
              default: JSON.stringify(doc.default),
            };
          } else {
            return { ...doc };
          }
        });
      } else if (prop === "asset_id") {
        t[prop] = Number(assettypecode2);
      } else {
        t[prop] = newdata2[prop];
      }
    }
    setloadingcreatemodel(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addModel`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(t),
    })
      .then((res) => res.json())
      .then((res2) => {
        setloadingcreatemodel(false);
        if (res2.success) {
          notification["success"]({
            message: "Model berhasil ditambahkan",
            duration: 3,
          });
          setnewdata2({
            asset_id: "",
            name: "",
            description: "",
            manufacturer_id: "",
            required_sn: false,
            model_columns: [],
            model_parts: [],
          });
          setmodalcreatemodel(false);
          // seteditpart(false);
          setmodeltrigger(res2.id);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };

  const handleAddManufacturer = () => {
    setloadingmanuf(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/addManufacturer`, {
      method: "POST",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datamanuf),
    })
      .then((res) => res.json())
      .then((res2) => {
        setloadingmanuf(false);
        setmodalmanuf(false);
        if (res2.success) {
          notification["success"]({
            message: "Manufacturer berhasil ditambahkan",
            duration: 2,
          });
          setdatamanuf({
            ...datamanuf,
            name: "",
          });
          settriggermanuf((prev) => prev + 1);
        } else if (!res2.success) {
          notification["error"]({
            message: res2.message,
            duration: 3,
          });
        }
      });
  };

  /**
   * A handler function to control `newdata.model_parts` value from children component (CreateConfigurationPart).
   *
   * @param {number} modelId
   * @param {number} quantity
   */
  const handlerModelPartsPayload = (modelId, quantity) => {
    setnewdata((prev) => {
      /** @type {{ id: number, quantity: number }[]} */
      let _modelParts = [...prev.model_parts];

      /**
       * If quantity is less or equal 0 then we remove it from the payload.
       * Otherwise, update or insert.
       */
      if (quantity <= 0) {
        _modelParts = _modelParts.filter(
          (modelPart) => modelPart.id !== modelId
        );
      } else {
        let isNewModelPart = true;

        _modelParts = _modelParts.map((modelPart) => {
          if (modelPart.id !== modelId) {
            return modelPart;
          }

          isNewModelPart = false;
          return { id: modelId, quantity };
        });

        if (isNewModelPart) {
          _modelParts.push({ id: modelId, quantity });
        }
      }

      return {
        ...prev,
        model_parts: _modelParts,
      };
    });
  };

  //5.useEffect
  useEffect(() => {
    if (!isAllowedToGetAssetList) {
      setpraloading(false);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getAssets`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        setassetdata(res2.data);
        setpraloading(false);
      });
  }, [isAllowedToGetAssetList]);

  useEffect(() => {
    if (!isAllowedToGetManufacturers) {
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getManufacturers`, {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    })
      .then((res) => res.json())
      .then((res2) => {
        const data = res2.data;

        setmanufdata(data);

        /** Set new inserted manufacturer as default selected option in the "Manufacturer" dropdown */
        if (triggermanuf > -1) {
          const latestInsertedManufacturer = data[data.length - 1];
          const newManufacturerId = latestInsertedManufacturer.id;

          /** Form control value */
          instanceForm.setFieldsValue({ manufacturer_id: newManufacturerId });

          /** It's necessary to update this state. This state will be used as a payload to the backend */
          setnewdata((prev) => ({
            ...prev,
            manufacturer_id: newManufacturerId,
          }));
        }
      });
  }, [triggermanuf, isAllowedToGetManufacturers]);

  /**
   * NOTE: Per 2022-04-25 saya disable ini karena tidak lagi diperlukan (state tidak ada yang consume di component ini atau child dari component ini.)
   */
  // useEffect(() => {
  //   fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getModels`, {
  //     method: `GET`,
  //     headers: {
  //       Authorization: JSON.parse(initProps),
  //     },
  //   })
  //     .then((res) => res.json())
  //     .then((res2) => {

  //       setmodeldata(res2.data.data);
  //       setcurrentidmodel(modeltrigger);
  //       // modeltrigger !== false ? seteditpart(true) : null;
  //     });
  // }, [modeltrigger]);

  useEffect(() => {
    if (idxdropdowntrigger !== -1) {
      setfielddata2((prev) => {
        const temp = prev;
        // temp[idxdropdowntrigger]["default"] = `${valuedropdowntrigger}`
        temp[idxdropdowntrigger]["default"] = {
          default: currentcheckeddropdown2,
          opsi: currentdropdown2,
        };
        return temp;
      });
    }
  }, [valuedropdowntrigger]);
  useEffect(() => {
    if (idxdropdowntrigger1 !== -1) {
      setfielddata((prev) => {
        const temp = prev;
        // temp[idxdropdowntrigger]["default"] = `${valuedropdowntrigger}`
        temp[idxdropdowntrigger1]["default"] = {
          default: currentcheckeddropdown2,
          opsi: currentdropdown2,
        };
        return temp;
      });
    }
  }, [valuedropdowntrigger1]);
  useEffect(() => {
    if (idxdropdowntrigger3 !== -1) {
      setfielddataa((prev) => {
        const temp = prev;
        // temp[idxdropdowntrigger]["default"] = `${valuedropdowntrigger}`
        temp[idxdropdowntrigger3]["default"] = {
          default: currentcheckeddropdownn2,
          opsi: currentdropdownn2,
        };
        return temp;
      });
    }
  }, [valuedropdowntrigger3]);
  useEffect(() => {
    setnewdata({
      ...newdata,
      model_columns: fielddata.concat(fielddata2),
    });
  }, [concatfieldtrigger]);
  useEffect(() => {
    if (addedfieldidx !== -1) {
      setaddedfield((prev) => {
        if (prev[addedfieldidx] === false) {
          prev[addedfieldidx] = true;
          return prev;
        } else if (typeof prev[addedfieldidx] === "undefined") {
          const temp2 = [...prev, true];
          return temp2;
        }
      });
    }
  }, [addedfieldtrigger]);
  useEffect(() => {
    if (addedfieldidx1 !== -1) {
      setaddedfield1((prev) => {
        if (prev[addedfieldidx1] === false) {
          prev[addedfieldidx1] = true;
          return prev;
        } else if (typeof prev[addedfieldidx1] === "undefined") {
          const temp2 = [...prev, true];
          return temp2;
        }
      });
    }
  }, [addedfieldtrigger1]);
  useEffect(() => {
    if (addedfieldidx3 !== -1) {
      setaddedfield3((prev) => {
        if (prev[addedfieldidx3] === false) {
          prev[addedfieldidx3] = true;
          return prev;
        } else if (typeof prev[addedfieldidx3] === "undefined") {
          const temp2 = [...prev, true];
          return temp2;
        }
      });
    }
  }, [addedfieldtrigger3]);

  useEffect(() => {
    if (idxdropdowntrigger2 !== -1) {
      setfielddataa2((prev) => {
        const temp = prev;
        temp[idxdropdowntrigger2]["default"] = {
          default: currentcheckeddropdownn2,
          opsi: currentdropdownn2,
        };
        return temp;
      });
    }
  }, [valuedropdowntrigger2]);
  useEffect(() => {
    setnewdata2({
      ...newdata2,
      model_columns: fielddataa.concat(fielddataa2),
    });
  }, [concatfieldtrigger2]);
  useEffect(() => {
    if (addedfieldidx2 !== -1) {
      setaddedfield2((prev) => {
        if (prev[addedfieldidx2] === false) {
          prev[addedfieldidx2] = true;
          return prev;
        } else if (typeof prev[addedfieldidx2] === "undefined") {
          const temp2 = [...prev, true];
          return temp2;
        }
      });
    }
  }, [addedfieldtrigger2]);

  useEffect(() => {
    setnewdata({ ...newdata, model_columns: fielddata });
  }, [newdatatrigger]);
  useEffect(() => {
    setnewdata2({ ...newdata2, model_columns: fielddataa });
  }, [newdatatrigger2]);

  useEffect(() => {
    var temp = [];
    if (concatpartvalue !== -1) {
      if (concatpartvalue.length === 0) {
        setnewdata({ ...newdata, model_parts: [] });
      } else {
        concatpartvalue.map((doc, idx) => {
          var idxtemp = temp.map((doc) => doc.id).indexOf(doc.id);
          if (idxtemp !== -1 && temp[idxtemp]["id"] === doc.id) {
            var idxof = temp.map((doc) => doc.id).indexOf(doc.id);
            temp[idxof] = {
              ...temp[idxof],
              quantity: temp[idxof].quantity + doc.quantity,
            };
          } else if (idxtemp === -1) {
            temp.push({
              id: doc.id,
              quantity: doc.quantity,
            });
          }
        });
        setnewdata({ ...newdata, model_parts: temp });
      }
    }
  }, [concatparttrigger]);
  useEffect(() => {
    if (cdidx !== -1) {
      setcurrentdropdown2((prev) => {
        return cd2.filter((doc10, idx10) => idx10 !== cdidx);
      });
      setcd2((prev) => prev.filter((doc11, idx11) => idx11 !== cdidx));
    }
  }, [cdtrigger]);
  useEffect(() => {
    if (cdpartidx !== -1) {
      setcurrentdropdownn2((prev) => {
        return cd2part.filter((doc10, idx10) => idx10 !== cdpartidx);
      });
      setcd2part((prev) => prev.filter((doc11, idx11) => idx11 !== cdpartidx));
    }
  }, [cdparttrigger]);

  return (
    <Layout
      st={st}
      tok={initProps}
      sidemenu={sidemenu}
      dataProfile={dataProfile}
      pathArr={pathArr}
    >
      <AccessControl hasPermission={MODEL_ADD}>
        <div
          className="w-full h-auto grid grid-cols-1 md:grid-cols-4"
          id="createAssetsWrapper"
        >
          <div className=" col-span-1 md:col-span-4 mb-8">
            <Sticky containerSelectorFocus="#createAgentsWrapper">
              <div className=" col-span-4 flex justify-between p-2 pt-4 border-t-2 border-b-2 bg-white">
                <h1 className="font-semibold py-2">Form Tambah Model</h1>
                <div className="flex space-x-2">
                  <Link href={`/admin/models`} legacyBehavior>
                    <Button
                      type="default" /*onClick={() => { console.log(fielddata2); console.log(newdata); }}*/
                    >
                      Batal
                    </Button>
                  </Link>
                  <Button
                    type="primary"
                    disabled={disabledaddfield || !isAllowedToAddModel}
                    loading={loadingcreate}
                    onClick={instanceForm.submit}
                  >
                    Simpan
                  </Button>
                </div>
              </div>
            </Sticky>
          </div>
          <div className="col-span-1 md:col-span-4 px-5 mb-8 flex flex-col">
            <div className="mb-5">
              <h1 className="font-bold text-xl">Informasi Model</h1>
            </div>
            <div className="shadow-md border p-8 flex flex-col rounded-md">
              {praloading ? (
                <Spin></Spin>
              ) : (
                <Form
                  form={instanceForm}
                  layout="vertical"
                  onFinish={handleCreateModel}
                  initialValues={newdata}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                    <Form.Item
                      name="asset_id"
                      label="Asset Type"
                      rules={[
                        {
                          required: true,
                          message: "Asset Type wajib diisi",
                        },
                      ]}
                    >
                      <TreeSelect
                        style={{ marginRight: `1rem` }}
                        dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                        treeData={assetdata}
                        disabled={
                          !isAllowedToGetAsset || !isAllowedToGetAssetList
                        }
                        placeholder="Pilih Asset Type"
                        treeDefaultExpandAll
                        onChange={(value, label, extra) => {
                          if (typeof value !== "undefined") {
                            onClickSelectAsset(
                              extra.allCheckedNodes[0].node.props.id
                            );
                          } else {
                            onClickSelectAsset(0);
                          }
                        }}
                        allowClear
                        showSearch
                        treeNodeFilterProp="title"
                        filterTreeNode={(search, item) => {
                          /** `showSearch`, `filterTreeNode`, and `treeNodeFilterProp` */
                          /** @see https://stackoverflow.com/questions/58499570/search-ant-design-tree-select-by-title */
                          return (
                            item.title
                              .toLowerCase()
                              .indexOf(search.toLowerCase()) >= 0
                          );
                        }}
                      />
                    </Form.Item>
                    <Form.Item
                      name="name"
                      label="Nama Model"
                      rules={[
                        {
                          required: true,
                          message: "Nama Model wajib diisi",
                        },
                      ]}
                    >
                      <Input
                        name="name"
                        onChange={(e) => {
                          setnewdata({ ...newdata, name: e.target.value });
                        }}
                      />
                    </Form.Item>
                  </div>
                  <div className="flex mb-2">
                    <Form.Item name="sku" label="SKU" className="w-full">
                      <Input
                        onChange={(e) => {
                          setnewdata({ ...newdata, sku: e.target.value });
                        }}
                      />
                    </Form.Item>
                  </div>
                  <div className="flex mb-2">
                    <div className="w-11/12 mr-2">
                      <Form.Item name="manufacturer_id" label="Manufacturer">
                        <Select
                          loading={loadingmanuf}
                          disabled={!isAllowedToGetManufacturers}
                          placeholder="Pilih Manufacturer"
                          onChange={(value) => {
                            setnewdata({ ...newdata, manufacturer_id: value });
                          }}
                        >
                          {manufdata.map((doc, idx) => {
                            return (
                              <Select.Option key={idx} value={doc.id}>
                                {doc.name}
                              </Select.Option>
                            );
                          })}
                        </Select>
                      </Form.Item>
                    </div>
                    <div
                      className="w-1/12 flex pt-2 my-auto items-center justify-center cursor-pointer"
                      onClick={() => {
                        if (!isAllowedToAddManufacturer) {
                          permissionWarningNotification(
                            "Menambahkan",
                            "Manufacturer"
                          );
                          return;
                        }
                        setmodalmanuf(true);
                      }}
                    >
                      <PlusSquareTwoTone style={{ fontSize: `1.5rem` }} />
                    </div>
                  </div>
                  <Form.Item name="description" label="Deskripsi">
                    <Input.TextArea
                      rows={4}
                      name="description"
                      onChange={(e) => {
                        setnewdata({ ...newdata, description: e.target.value });
                      }}
                    />
                  </Form.Item>
                  <div className="flex mb-5">
                    <Checkbox
                      style={{ marginRight: `0.5rem` }}
                      onChange={(e) => {
                        setnewdata({
                          ...newdata,
                          required_sn: e.target.checked,
                        });
                      }}
                      checked={newdata.required_sn}
                    />{" "}
                    Serial Number wajib ada
                  </div>
                  <div className="flex">
                    <Checkbox
                      style={{ marginRight: `0.5rem` }}
                      onChange={(e) => {
                        setnewdata({
                          ...newdata,
                          is_consumable: e.target.checked,
                        });
                      }}
                      checked={newdata.is_consumable}
                    />{" "}
                    Model Bulk
                  </div>
                </Form>
              )}
            </div>
          </div>
          <div className=" col-span-1 md:col-span-4 px-5 mb-8 flex flex-col">
            <div className="mb-5">
              <h1 className="font-bold text-xl">Spesifikasi Model</h1>
            </div>
            {loadingspec ? (
              <Spin />
            ) : (
              <>
                {fielddata.map((doc, idx) => {
                  return (
                    <>
                      {addedfield1[idx] === true ? (
                        <div
                          key={idx}
                          className={`${pointevent} shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md cursor-pointer`}
                          onClick={() => {
                            const temp = [...addedfield1];
                            temp[idx] = false;
                            for (var i = 0; i < temp.length; i++) {
                              if (i !== idx) {
                                temp[i] = true;
                              }
                            }
                            setaddedfield1(temp);
                            setcurrentfield(fielddata[idx]);
                            if (
                              doc.data_type === "dropdown" ||
                              doc.data_type === "checkbox"
                            ) {
                              setcurrentdropdown2(doc.default.opsi);
                              setcd2(doc.default.opsi);
                              setcurrentcheckeddropdown2(doc.default.default);
                            }
                            if (
                              fielddata[idx].data_type !== "dropdown" ||
                              fielddata[idx].data_type !== "checkbox"
                            ) {
                              if (
                                fielddata[idx].name !== "" &&
                                fielddata[idx].data_type !== ""
                              ) {
                                setdisabledtambah(false);
                              } else {
                                setdisabledtambah(true);
                              }
                            } else {
                              if (
                                doc.default.opsi.some(
                                  (docopsi) => docopsi === ""
                                )
                              ) {
                                setdisabledtambah(true);
                              } else {
                                setdisabledtambah(false);
                              }
                            }
                            setdisabledaddfield(true);
                            setpointevent("pointer-events-none");
                          }}
                        >
                          <div className="font-semibold mb-2">
                            {doc.name}
                            {fielddata[idx].required ? (
                              <span className="judulField"></span>
                            ) : null}{" "}
                            <span className="text-gray-400 text-sm">
                              (
                              {doc.data_type === "single"
                                ? "Single Textbox"
                                : doc.data_type.charAt(0).toUpperCase() +
                                  doc.data_type.slice(1)}
                              {doc.data_type === "paragraph" && ` Text`})
                            </span>
                          </div>
                          <div className="rounded border w-full pl-3 py-2 flex items-center my-auto">
                            {doc.data_type === "checkbox" ||
                            doc.data_type === "dropdown" ||
                            doc.data_type === "paragraph" ||
                            doc.data_type === "date" ? (
                              <>
                                {doc.data_type === "dropdown" && (
                                  <div className="flex flex-col w-full">
                                    {doc.default.opsi.map((dok, idk) => {
                                      return (
                                        <div
                                          key={idk}
                                          className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                        >
                                          <Checkbox
                                            disabled
                                            checked={
                                              doc.default.default === idk
                                                ? true
                                                : false
                                            }
                                            style={{ marginRight: `0.5rem` }}
                                          />
                                          <p className="mb-0">{dok}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                {doc.data_type === "checkbox" && (
                                  <div className="flex flex-col w-full">
                                    {doc.default.opsi.map((dok, idk) => {
                                      return (
                                        <div
                                          key={idk}
                                          className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                        >
                                          <Checkbox
                                            disabled
                                            checked={
                                              doc.default.default.indexOf(
                                                idk
                                              ) !== -1
                                                ? true
                                                : false
                                            }
                                            style={{ marginRight: `0.5rem` }}
                                          />
                                          <p className="mb-0">{dok}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                {doc.data_type === "date" && (
                                  <div className="flex justify-between w-full px-3">
                                    <p className="mb-0">{doc.default}</p>
                                    <div>
                                      <CalendarOutlined></CalendarOutlined>
                                    </div>
                                  </div>
                                )}
                                {doc.data_type === "paragraph" && (
                                  <div className="flex h-20">{doc.default}</div>
                                )}
                              </>
                            ) : (
                              <p className="mb-0">{doc.default}</p>
                            )}
                          </div>
                          <style jsx>
                            {`
                                                                      .judulField::before{
                                                                          content: '*';
                                                                          color: red;
                                                                      }
                                                                  `}
                          </style>
                        </div>
                      ) : (
                        <div
                          key={idx}
                          className="shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md"
                        >
                          <Form layout="vertical" initialValues={currentfield}>
                            <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                              <Form.Item
                                name="name"
                                label="Nama Spesifikasi"
                                rules={[
                                  {
                                    required: true,
                                    message: "Nama Spesifikasi wajib diisi",
                                  },
                                ]}
                              >
                                <Input
                                  required
                                  name="name"
                                  onChange={(e) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      name: e.target.value,
                                    });
                                    if (e.target.value === "") {
                                      setdisabledtambah(true);
                                    } else if (
                                      e.target.value !== "" &&
                                      currentfield.data_type !== "" &&
                                      currentdropdown2.every(
                                        (doca, idxa) => doca !== ""
                                      )
                                    ) {
                                      setdisabledtambah(false);
                                    }
                                  }}
                                />
                              </Form.Item>
                              <Form.Item
                                name="data_type"
                                label="Tipe Field"
                                rules={[
                                  {
                                    required: true,
                                    message: "Tipe Field wajib diisi",
                                  },
                                ]}
                              >
                                <Select
                                  placeholder="Pilih Tipe Field"
                                  onChange={(value) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      data_type: value,
                                    });
                                    if (
                                      value === "dropdown" ||
                                      value === "checkbox"
                                    ) {
                                      if (
                                        currentdropdown2.every(
                                          (doca, idxa) => doca !== ""
                                        )
                                      ) {
                                        setdisabledtambah(false);
                                      } else {
                                        setdisabledtambah(true);
                                      }
                                    } else {
                                      setdisabledtambah(false);
                                    }
                                    if (value === "dropdown") {
                                      setcurrentcheckeddropdown2("");
                                      setcurrentdropdown2(["", ""]);
                                      setcd2(["", ""]);
                                      setdisabledtambah(true);
                                    }
                                    if (value === "checkbox") {
                                      setcurrentcheckeddropdown2([]);
                                      setcurrentdropdown2(["", ""]);
                                      setcd2(["", ""]);
                                      setdisabledtambah(true);
                                    }
                                  }}
                                  name="data_type"
                                >
                                  <Select.Option value={"dropdown"}>
                                    Dropdown
                                  </Select.Option>
                                  <Select.Option value={"number"}>
                                    Number
                                  </Select.Option>
                                  <Select.Option value={"paragraph"}>
                                    Paragraph Text
                                  </Select.Option>
                                  <Select.Option value={"checkbox"}>
                                    Checkbox
                                  </Select.Option>
                                  <Select.Option value={"single"}>
                                    Single Textbox
                                  </Select.Option>
                                  <Select.Option value={"date"}>
                                    Date
                                  </Select.Option>
                                </Select>
                              </Form.Item>
                            </div>
                            <Form.Item name="default" label="Default">
                              {currentfield.data_type.toLowerCase() ===
                              "dropdown" ? (
                                <div className="flex flex-col">
                                  <h1>
                                    Default hanya dipilih 1 (satu) dari beberapa
                                    opsi dibawah ini
                                  </h1>
                                  {currentdropdown2.map((docdd, idxx) => (
                                    <div className="flex mb-3">
                                      <div className="w-7 flex items-center">
                                        <Checkbox
                                          checked={
                                            currentcheckeddropdown2 === idxx
                                              ? true
                                              : false
                                          }
                                          onChange={(e) => {
                                            if (e.target.checked === true) {
                                              setcurrentcheckeddropdown2(idxx);
                                            }
                                          }}
                                        ></Checkbox>
                                      </div>
                                      <div className="w-10/12 mr-5">
                                        <Input
                                          style={{ marginRight: `0.5rem` }}
                                          defaultValue={docdd}
                                          placeholder={`Masukkan opsi ke-${
                                            idxx + 1
                                          }`}
                                          onChange={(e) => {
                                            setcurrentdropdown2((prev) => {
                                              const temp = prev;
                                              temp[idxx] = e.target.value;
                                              return temp;
                                            });
                                            setcd2((prev) => {
                                              const temp = prev;
                                              temp[idxx] = e.target.value;
                                              return temp;
                                            });
                                            if (
                                              e.target.value !== "" &&
                                              currentdropdown2.every(
                                                (doca, idxa) => doca !== ""
                                              ) &&
                                              currentfield.name !== ""
                                            ) {
                                              setdisabledtambah(false);
                                            } else if (
                                              e.target.value === "" ||
                                              currentfield.name === ""
                                            ) {
                                              setdisabledtambah(true);
                                            }
                                          }}
                                        />
                                      </div>
                                      <div
                                        className="w-1/12 flex justify-around"
                                        onClick={() => {
                                          setcurrentdropdown2([]);
                                          setcdtrigger((prev) => !prev);
                                          setcdidx(idxx);
                                        }}
                                      >
                                        <Button type="danger">-</Button>
                                      </div>
                                    </div>
                                  ))}
                                  <div className="mx-auto my-3">
                                    <Button
                                      onClick={() => {
                                        setcurrentdropdown2([
                                          ...currentdropdown2,
                                          "",
                                        ]);
                                        setcd2([...cd2, ""]);
                                        setdisabledtambah(true);
                                      }}
                                    >
                                      + Tambah Opsi
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                              {currentfield.data_type.toLowerCase() ===
                              "checkbox" ? (
                                <div className="flex flex-col">
                                  <h1>
                                    Default dapat dipilih lebih dari 1 (satu)
                                    opsi dibawah ini
                                  </h1>
                                  {currentdropdown2.map((docdd, idxx) => {
                                    const idxchecked =
                                      currentcheckeddropdown2.includes(idxx);
                                    return (
                                      <div className="flex mb-3">
                                        <div className="w-7 flex items-center">
                                          <Checkbox
                                            defaultChecked={idxchecked}
                                            onChange={(e) => {
                                              if (e.target.checked === true) {
                                                setcurrentcheckeddropdown2(
                                                  (prev) => {
                                                    var temp = prev;
                                                    temp.push(idxx);
                                                    return temp;
                                                  }
                                                );
                                              } else {
                                                setcurrentcheckeddropdown2(
                                                  (prev) => {
                                                    var temp = prev;
                                                    const index =
                                                      temp.indexOf(idxx);
                                                    temp.splice(index, 1);
                                                    return temp;
                                                  }
                                                );
                                              }
                                            }}
                                          ></Checkbox>
                                        </div>
                                        <div className="w-10/12 mr-5">
                                          <Input
                                            style={{ marginRight: `0.5rem` }}
                                            defaultValue={docdd}
                                            placeholder={`Masukkan opsi ke-${
                                              idxx + 1
                                            }`}
                                            onChange={(e) => {
                                              setcurrentdropdown2((prev) => {
                                                const temp = prev;
                                                temp[idxx] = e.target.value;
                                                return temp;
                                              });
                                              setcd2((prev) => {
                                                const temp = prev;
                                                temp[idxx] = e.target.value;
                                                return temp;
                                              });
                                              if (
                                                e.target.value !== "" &&
                                                currentdropdown2.every(
                                                  (doca, idxa) => doca !== ""
                                                ) &&
                                                currentfield.name !== ""
                                              ) {
                                                setdisabledtambah(false);
                                              } else if (
                                                e.target.value === "" ||
                                                currentfield.name === ""
                                              ) {
                                                setdisabledtambah(true);
                                              }
                                            }}
                                          />
                                        </div>
                                        <div
                                          className="w-1/12 flex justify-around"
                                          onClick={() => {
                                            setcurrentdropdown2([]);
                                            setcdtrigger((prev) => !prev);
                                            setcdidx(idxx);
                                          }}
                                        >
                                          <Button type="danger">-</Button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                  <div className="mx-auto my-3">
                                    <Button
                                      onClick={() => {
                                        setcurrentdropdown2([
                                          ...currentdropdown2,
                                          "",
                                        ]);
                                        setcd2([...cd2, ""]);
                                        setdisabledtambah(true);
                                      }}
                                    >
                                      + Tambah Opsi
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                              {currentfield.data_type.toLowerCase() ===
                                "number" && (
                                <InputNumber
                                  style={{ width: `30%` }}
                                  defaultValue={fielddata[idx].default}
                                  placeholder={`Masukkan default ${currentfield.name}`}
                                  onChange={(value) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      default: `${value}`,
                                    });
                                  }}
                                ></InputNumber>
                              )}
                              {currentfield.data_type.toLowerCase() ===
                                "paragraph" && (
                                <Input.TextArea
                                  rows={4}
                                  placeholder={`Masukkan default ${currentfield.name}`}
                                  defaultValue={fielddata[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input.TextArea>
                              )}
                              {currentfield.data_type.toLowerCase() ===
                                "string" && (
                                <Input
                                  placeholder={`Masukkan default ${currentfield.name}`}
                                  defaultValue={fielddata[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input>
                              )}
                              {currentfield.data_type.toLowerCase() ===
                                "single" && (
                                <Input
                                  placeholder={`Masukkan default ${currentfield.name}`}
                                  defaultValue={fielddata[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input>
                              )}
                              {currentfield.data_type.toLowerCase() ===
                                "date" && (
                                <DatePicker
                                  style={{ width: `30%` }}
                                  placeholder={`Masukkan default ${currentfield.name}`}
                                  onChange={(value, dateString) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      default: dateString,
                                    });
                                  }}
                                ></DatePicker>
                              )}
                            </Form.Item>
                            <hr />
                            <div className="flex mt-4 justify-end">
                              <Popconfirm
                                placement="bottom"
                                title={`Apakah anda yakin ingin menghapus field ${
                                  doc.name === "" ? "ini" : doc.name
                                }?`}
                                okText="Ya"
                                cancelText="Tidak"
                                onConfirm={() => {
                                  setfielddata((prev) =>
                                    prev.filter((_, idxx) => idxx !== idx)
                                  );
                                  setnewdata((prev) => {
                                    var temp = prev;
                                    temp.model_columns =
                                      temp.model_columns.filter(
                                        (docxx, idxx) => docxx.id !== doc.id
                                      );
                                    return temp;
                                  });
                                  setaddedfield1((prev) => {
                                    prev.splice(idx, 1);
                                    return prev;
                                  });
                                  setdisabledaddfield(false);
                                  setpointevent("");
                                  // setcurrentdropdown2(["", ""])
                                }}
                              >
                                <div className="flex items-center mr-4 hover:text-red-500 cursor-pointer">
                                  <DeleteOutlined
                                    style={{
                                      fontSize: `1.25rem`,
                                    }}
                                  ></DeleteOutlined>
                                </div>
                              </Popconfirm>
                              <div className=" flex items-center mr-4">
                                <Checkbox
                                  checked={currentfield.required}
                                  style={{ marginRight: `0.5rem` }}
                                  onChange={(e) => {
                                    setcurrentfield({
                                      ...currentfield,
                                      required: e.target.checked,
                                    });
                                  }}
                                />{" "}
                                Required
                              </div>
                              <Button
                                type="primary"
                                disabled={disabledtambah}
                                onClick={() => {
                                  if (
                                    currentfield.data_type === "dropdown" ||
                                    currentfield.data_type === "checkbox"
                                  ) {
                                    setidxdropdowntrigger1(idx);
                                    setvaluedropdowntrigger1((prev) => !prev);
                                  }
                                  const temp = fielddata;
                                  temp[idx] = currentfield;
                                  setfielddata(temp);
                                  setaddedfieldidx1(idx);
                                  setaddedfieldtrigger1((prev) => !prev);
                                  setconcatfieldtrigger((prev) => !prev);
                                  setdisabledaddfield(false);
                                  setpointevent("");
                                }}
                              >
                                Tambah
                              </Button>
                            </div>
                          </Form>
                        </div>
                      )}
                    </>
                  );
                })}
              </>
            )}
            {fielddata2.map((doc, idx) => {
              return (
                <>
                  {addedfield[idx] === true ? (
                    <div
                      key={idx}
                      className={`${pointevent} shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md cursor-pointer`}
                      onClick={() => {
                        const temp = [...addedfield];
                        temp[idx] = false;
                        for (var i = 0; i < temp.length; i++) {
                          if (i !== idx) {
                            temp[i] = true;
                          }
                        }
                        setaddedfield(temp);
                        setcurrentfield(fielddata2[idx]);
                        if (
                          doc.data_type === "dropdown" ||
                          doc.data_type === "checkbox"
                        ) {
                          setcurrentdropdown2(doc.default.opsi);
                          setcd2(doc.default.opsi);
                          setcurrentcheckeddropdown2(doc.default.default);
                        }
                        if (
                          fielddata2[idx].data_type !== "dropdown" ||
                          fielddata2[idx].data_type !== "checkbox"
                        ) {
                          if (
                            fielddata2[idx].name !== "" &&
                            fielddata2[idx].data_type !== ""
                          ) {
                            setdisabledtambah(false);
                          } else {
                            setdisabledtambah(true);
                          }
                        } else {
                          if (
                            doc.default.opsi.some((docopsi) => docopsi === "")
                          ) {
                            setdisabledtambah(true);
                          } else {
                            setdisabledtambah(false);
                          }
                        }
                        setdisabledaddfield(true);
                        setpointevent("pointer-events-none");
                      }}
                    >
                      <div className="font-semibold mb-2">
                        {doc.name}
                        {fielddata2[idx].required ? (
                          <span className="judulField"></span>
                        ) : null}{" "}
                        <span className="text-gray-400 text-sm">
                          (
                          {doc.data_type === "single"
                            ? "Single Textbox"
                            : doc.data_type.charAt(0).toUpperCase() +
                              doc.data_type.slice(1)}
                          {doc.data_type === "paragraph" && ` Text`})
                        </span>
                      </div>
                      <div className="rounded border w-full pl-3 py-2 flex items-center my-auto">
                        {doc.data_type === "checkbox" ||
                        doc.data_type === "dropdown" ||
                        doc.data_type === "paragraph" ||
                        doc.data_type === "date" ? (
                          <>
                            {doc.data_type === "dropdown" && (
                              <div className="flex flex-col w-full">
                                {doc.default.opsi.map((dok, idk) => {
                                  return (
                                    <div
                                      key={idk}
                                      className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                    >
                                      <Checkbox
                                        disabled
                                        checked={
                                          doc.default.default === idk
                                            ? true
                                            : false
                                        }
                                        style={{ marginRight: `0.5rem` }}
                                      />
                                      <p className="mb-0">{dok}</p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {doc.data_type === "checkbox" && (
                              <div className="flex flex-col w-full">
                                {doc.default.opsi.map((dok, idk) => {
                                  return (
                                    <div
                                      key={idk}
                                      className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                    >
                                      <Checkbox
                                        disabled
                                        checked={
                                          doc.default.default.indexOf(idk) !==
                                          -1
                                            ? true
                                            : false
                                        }
                                        style={{ marginRight: `0.5rem` }}
                                      />
                                      <p className="mb-0">{dok}</p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {doc.data_type === "date" && (
                              <div className="flex justify-between w-full px-3">
                                <p className="mb-0">{doc.default}</p>
                                <div>
                                  <CalendarOutlined></CalendarOutlined>
                                </div>
                              </div>
                            )}
                            {doc.data_type === "paragraph" && (
                              <div className="flex h-20">{doc.default}</div>
                            )}
                          </>
                        ) : (
                          <p className="mb-0">{doc.default}</p>
                        )}
                      </div>
                      <style jsx>
                        {`
                                                          .judulField::before{
                                                              content: '*';
                                                              color: red;
                                                          }
                                                      `}
                      </style>
                    </div>
                  ) : (
                    <div
                      key={idx}
                      className="shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md"
                    >
                      <Form layout="vertical" initialValues={currentfield}>
                        <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                          <Form.Item
                            name="name"
                            label="Nama Spesifikasi"
                            rules={[
                              {
                                required: true,
                                message: "Nama Spesifikasi wajib diisi",
                              },
                            ]}
                          >
                            <Input
                              required
                              name="name"
                              onChange={(e) => {
                                setcurrentfield({
                                  ...currentfield,
                                  name: e.target.value,
                                });
                                if (e.target.value === "") {
                                  setdisabledtambah(true);
                                } else if (
                                  e.target.value !== "" &&
                                  currentfield.data_type !== "" &&
                                  currentdropdown2.every(
                                    (doca, idxa) => doca !== ""
                                  )
                                ) {
                                  setdisabledtambah(false);
                                }
                              }}
                            />
                          </Form.Item>
                          <Form.Item
                            name="data_type"
                            label="Tipe Field"
                            rules={[
                              {
                                required: true,
                                message: "Tipe Field wajib diisi",
                              },
                            ]}
                          >
                            <Select
                              placeholder="Pilih Tipe Field"
                              onChange={(value) => {
                                setcurrentfield({
                                  ...currentfield,
                                  data_type: value,
                                });
                                if (
                                  value === "dropdown" ||
                                  value === "checkbox"
                                ) {
                                  if (
                                    currentdropdown2.every(
                                      (doca, idxa) => doca !== ""
                                    )
                                  ) {
                                    setdisabledtambah(false);
                                  } else {
                                    setdisabledtambah(true);
                                  }
                                } else {
                                  setdisabledtambah(false);
                                }
                                if (value === "dropdown") {
                                  setcurrentcheckeddropdown2("");
                                  setcurrentdropdown2(["", ""]);
                                  setcd2(["", ""]);
                                  setdisabledtambah(true);
                                }
                                if (value === "checkbox") {
                                  setcurrentcheckeddropdown2([]);
                                  setcurrentdropdown2(["", ""]);
                                  setcd2(["", ""]);
                                  setdisabledtambah(true);
                                }
                              }}
                              name="data_type"
                            >
                              <Select.Option value={"dropdown"}>
                                Dropdown
                              </Select.Option>
                              <Select.Option value={"number"}>
                                Number
                              </Select.Option>
                              <Select.Option value={"paragraph"}>
                                Paragraph Text
                              </Select.Option>
                              <Select.Option value={"checkbox"}>
                                Checkbox
                              </Select.Option>
                              <Select.Option value={"single"}>
                                Single Textbox
                              </Select.Option>
                              <Select.Option value={"date"}>Date</Select.Option>
                            </Select>
                          </Form.Item>
                        </div>
                        <Form.Item name="default" label="Default">
                          {currentfield.data_type.toLowerCase() ===
                          "dropdown" ? (
                            <div className="flex flex-col">
                              <h1>
                                Default hanya dipilih 1 (satu) dari beberapa
                                opsi dibawah ini
                              </h1>
                              {currentdropdown2.map((docdd, idxx) => (
                                <div className="flex mb-3">
                                  <div className="w-7 flex items-center">
                                    <Checkbox
                                      checked={
                                        currentcheckeddropdown2 === idxx
                                          ? true
                                          : false
                                      }
                                      onChange={(e) => {
                                        if (e.target.checked === true) {
                                          setcurrentcheckeddropdown2(idxx);
                                        }
                                      }}
                                    ></Checkbox>
                                  </div>
                                  <div className="w-10/12 mr-5">
                                    <Input
                                      style={{ marginRight: `0.5rem` }}
                                      defaultValue={docdd}
                                      placeholder={`Masukkan opsi ke-${
                                        idxx + 1
                                      }`}
                                      onChange={(e) => {
                                        setcurrentdropdown2((prev) => {
                                          const temp = prev;
                                          temp[idxx] = e.target.value;
                                          return temp;
                                        });
                                        setcd2((prev) => {
                                          const temp = prev;
                                          temp[idxx] = e.target.value;
                                          return temp;
                                        });
                                        if (
                                          e.target.value !== "" &&
                                          currentdropdown2.every(
                                            (doca, idxa) => doca !== ""
                                          ) &&
                                          currentfield.name !== ""
                                        ) {
                                          setdisabledtambah(false);
                                        } else if (
                                          e.target.value === "" ||
                                          currentfield.name === ""
                                        ) {
                                          setdisabledtambah(true);
                                        }
                                      }}
                                    />
                                  </div>
                                  <div
                                    className="w-1/12 flex justify-around"
                                    onClick={() => {
                                      setcurrentdropdown2([]);
                                      setcdtrigger((prev) => !prev);
                                      setcdidx(idxx);
                                    }}
                                  >
                                    <Button type="danger">-</Button>
                                  </div>
                                </div>
                              ))}
                              <div className="mx-auto my-3">
                                <Button
                                  onClick={() => {
                                    setcurrentdropdown2([
                                      ...currentdropdown2,
                                      "",
                                    ]);
                                    setcd2([...cd2, ""]);
                                    setdisabledtambah(true);
                                  }}
                                >
                                  + Tambah Opsi
                                </Button>
                              </div>
                            </div>
                          ) : null}
                          {currentfield.data_type.toLowerCase() ===
                          "checkbox" ? (
                            <div className="flex flex-col">
                              <h1>
                                Default dapat dipilih lebih dari 1 (satu) opsi
                                dibawah ini
                              </h1>
                              {currentdropdown2.map((docdd, idxx) => {
                                const idxchecked =
                                  currentcheckeddropdown2.includes(idxx);
                                return (
                                  <div className="flex mb-3">
                                    <div className="w-7 flex items-center">
                                      <Checkbox
                                        defaultChecked={idxchecked}
                                        onChange={(e) => {
                                          if (e.target.checked === true) {
                                            setcurrentcheckeddropdown2(
                                              (prev) => {
                                                var temp = prev;
                                                temp.push(idxx);
                                                return temp;
                                              }
                                            );
                                          } else {
                                            setcurrentcheckeddropdown2(
                                              (prev) => {
                                                var temp = prev;
                                                const index =
                                                  temp.indexOf(idxx);
                                                temp.splice(index, 1);
                                                return temp;
                                              }
                                            );
                                          }
                                        }}
                                      ></Checkbox>
                                    </div>
                                    <div className="w-10/12 mr-5">
                                      <Input
                                        style={{ marginRight: `0.5rem` }}
                                        defaultValue={docdd}
                                        placeholder={`Masukkan opsi ke-${
                                          idxx + 1
                                        }`}
                                        onChange={(e) => {
                                          setcurrentdropdown2((prev) => {
                                            const temp = prev;
                                            temp[idxx] = e.target.value;
                                            return temp;
                                          });
                                          setcd2((prev) => {
                                            const temp = prev;
                                            temp[idxx] = e.target.value;
                                            return temp;
                                          });
                                          if (
                                            e.target.value !== "" &&
                                            currentdropdown2.every(
                                              (doca, idxa) => doca !== ""
                                            ) &&
                                            currentfield.name !== ""
                                          ) {
                                            setdisabledtambah(false);
                                          } else if (
                                            e.target.value === "" ||
                                            currentfield.name === ""
                                          ) {
                                            setdisabledtambah(true);
                                          }
                                        }}
                                      />
                                    </div>
                                    <div
                                      className="w-1/12 flex justify-around"
                                      onClick={() => {
                                        setcurrentdropdown2([]);
                                        setcdtrigger((prev) => !prev);
                                        setcdidx(idxx);
                                      }}
                                    >
                                      <Button type="danger">-</Button>
                                    </div>
                                  </div>
                                );
                              })}
                              <div className="mx-auto my-3">
                                <Button
                                  onClick={() => {
                                    setcurrentdropdown2([
                                      ...currentdropdown2,
                                      "",
                                    ]);
                                    setcd2([...cd2, ""]);
                                    setdisabledtambah(true);
                                  }}
                                >
                                  + Tambah Opsi
                                </Button>
                              </div>
                            </div>
                          ) : null}
                          {currentfield.data_type.toLowerCase() ===
                            "number" && (
                            <InputNumber
                              style={{ width: `30%` }}
                              defaultValue={fielddata2[idx].default}
                              placeholder={`Masukkan default ${currentfield.name}`}
                              onChange={(value) => {
                                setcurrentfield({
                                  ...currentfield,
                                  default: `${value}`,
                                });
                              }}
                            ></InputNumber>
                          )}
                          {currentfield.data_type.toLowerCase() ===
                            "paragraph" && (
                            <Input.TextArea
                              rows={4}
                              placeholder={`Masukkan default ${currentfield.name}`}
                              defaultValue={fielddata2[idx].default}
                              onChange={(e) => {
                                setcurrentfield({
                                  ...currentfield,
                                  default: e.target.value,
                                });
                              }}
                            ></Input.TextArea>
                          )}
                          {currentfield.data_type.toLowerCase() ===
                            "string" && (
                            <Input
                              placeholder={`Masukkan default ${currentfield.name}`}
                              defaultValue={fielddata2[idx].default}
                              onChange={(e) => {
                                setcurrentfield({
                                  ...currentfield,
                                  default: e.target.value,
                                });
                              }}
                            ></Input>
                          )}
                          {currentfield.data_type.toLowerCase() ===
                            "single" && (
                            <Input
                              placeholder={`Masukkan default ${currentfield.name}`}
                              defaultValue={fielddata2[idx].default}
                              onChange={(e) => {
                                setcurrentfield({
                                  ...currentfield,
                                  default: e.target.value,
                                });
                              }}
                            ></Input>
                          )}
                          {currentfield.data_type.toLowerCase() === "date" && (
                            <DatePicker
                              style={{ width: `30%` }}
                              placeholder={`Masukkan default ${currentfield.name}`}
                              onChange={(value, dateString) => {
                                setcurrentfield({
                                  ...currentfield,
                                  default: dateString,
                                });
                              }}
                            ></DatePicker>
                          )}
                        </Form.Item>
                        <hr />
                        <div className="flex mt-4 justify-end">
                          <Popconfirm
                            placement="bottom"
                            title={`Apakah anda yakin ingin menghapus field ${
                              doc.name === "" ? "ini" : doc.name
                            }?`}
                            okText="Ya"
                            cancelText="Tidak"
                            onConfirm={() => {
                              setfielddata2((prev) =>
                                prev.filter((_, idxx) => idxx !== idx)
                              );
                              setnewdata((prev) => {
                                var temp = prev;
                                temp.model_columns = temp.model_columns.filter(
                                  (_, idxx) => idxx !== fielddata.length + idx
                                );
                                return temp;
                              });
                              setaddedfield((prev) => {
                                prev.splice(idx, 1);
                                return prev;
                              });
                              setdisabledaddfield(false);
                              setpointevent("");
                              // setcurrentdropdown2(["", ""])
                            }}
                          >
                            <div className="flex items-center mr-4 hover:text-red-500 cursor-pointer">
                              <DeleteOutlined
                                style={{
                                  fontSize: `1.25rem`,
                                }}
                              ></DeleteOutlined>
                            </div>
                          </Popconfirm>
                          <div className=" flex items-center mr-4">
                            <Checkbox
                              checked={currentfield.required}
                              style={{ marginRight: `0.5rem` }}
                              onChange={(e) => {
                                setcurrentfield({
                                  ...currentfield,
                                  required: e.target.checked,
                                });
                              }}
                            />{" "}
                            Required
                          </div>
                          <Button
                            type="primary"
                            disabled={disabledtambah}
                            onClick={() => {
                              if (
                                currentfield.data_type === "dropdown" ||
                                currentfield.data_type === "checkbox"
                              ) {
                                setidxdropdowntrigger(idx);
                                setvaluedropdowntrigger((prev) => !prev);
                              }
                              const temp = fielddata2;
                              temp[idx] = currentfield;
                              setfielddata2(temp);
                              setaddedfieldidx(idx);
                              setaddedfieldtrigger((prev) => !prev);
                              setconcatfieldtrigger((prev) => !prev);
                              setdisabledaddfield(false);
                              setpointevent("");
                            }}
                          >
                            Tambah
                          </Button>
                        </div>
                      </Form>
                    </div>
                  )}
                </>
              );
            })}
            <div className="w-full flex justify-center mt-5">
              <Button
                type="dashed"
                disabled={disabledaddfield}
                style={{ width: `80%`, height: `4rem` }}
                onClick={onClickAddField}
              >
                + Tambah Spesifikasi Model
              </Button>
            </div>
          </div>

          {!newdata.is_consumable && (
            <CreateConfigurationPart
              isAllowedToEditPart={!disabledaddpart}
              toggleModalCreateModel={setmodalcreatemodel}
              onUpdateModelPartsPayload={handlerModelPartsPayload}
            />
          )}

          {/* {!newdata.is_consumable && (
            <div className=" mb-8 col-span-1 md:col-span-4 px-5 flex flex-col bg-red-400 space-y-5">
              <div className="mb-5">
                <h1 className="font-bold text-xl">Konfigurasi Part Model</h1>
              </div>

              {modelpartfielddata.length > 0 && (
                <Collapse accordion className="bg-indigo-400">
                  {modelpartfielddata.map((doc, idx) => {
                    return (
                      <Panel
                        id={`panel${idx}`}
                        key={idx}
                        header={<strong>{doc.name}</strong>}
                        extra={
                          <div className="flex">
                            <Popconfirm
                              placement="bottom"
                              title={`Apakah anda yakin ingin menghapus Model ${
                                doc.name === "" ? "ini" : doc.name
                              } dari Model Part ${newdata.name}?`}
                              okText="Ya"
                              cancelText="Tidak"
                              onConfirm={() => {
                                setmodelpartfielddata((prev) =>
                                  prev.filter((_, idxx) => idxx !== idx)
                                );
                                setnewdata((prev) => {
                                  var temp = prev;
                                  const idxdata = temp.model_parts
                                    .map((doc2) => doc2.id)
                                    .indexOf(doc.id);
                                  if (temp.model_parts[idxdata].quantity > 1) {
                                    temp.model_parts[idxdata].quantity -= 1;
                                  } else {
                                    temp.model_parts.splice(idxdata, 1);
                                  }
                                  return temp;
                                });
                              }}
                            >
                              <CloseCircleOutlined style={{ color: `red` }} />
                            </Popconfirm>
                          </div>
                        }
                      >
                        <div className="flex flex-col p-3">
                          <div className="flex flex-col mb-5">
                            <h1 className="font-semibold mb-1">
                              Asset Type <span className="judulassettype"></span>
                            </h1>
                            <div className="rounded bg-gray-200 w-full flex items-center my-auto h-12 px-2">
                              <p className="mb-0 text-sm">{doc.asset.name}</p>
                            </div>
                          </div>
                          {doc.model_columns.map((docmc, idxmc) => {
                            return (
                              <div className="flex flex-col mb-5">
                                <h1 className="font-semibold mb-1">
                                  {docmc.name}{" "}
                                  {docmc.required ? (
                                    <span className="judulsn"></span>
                                  ) : null}{" "}
                                  <span className="text-gray-400">
                                    (
                                    {docmc.data_type === "single"
                                      ? "Single Textbox"
                                      : docmc.data_type.charAt(0).toUpperCase() +
                                        docmc.data_type.slice(1)}
                                    {docmc.data_type === "paragraph" && ` Text`})
                                  </span>
                                </h1>
                                <div className="w-full flex flex-col justify-center my-auto px-2 py-1">
                                  {docmc.data_type === "dropdown" ||
                                  docmc.data_type === "checkbox" ||
                                  docmc.data_type === "paragraph" ||
                                  docmc.data_type === "date" ? (
                                    <>
                                      {docmc.data_type === "dropdown" && (
                                        <>
                                          {docmc.default.opsi.map(
                                            (docopsi, idxopsi) => (
                                              <div
                                                key={idxopsi}
                                                className="rounded bg-white border w-3/12 flex items-center my-auto px-2 py-1 mb-1"
                                              >
                                                <Checkbox
                                                  disabled
                                                  checked={
                                                    idxopsi ===
                                                    docmc.default.default
                                                  }
                                                  style={{
                                                    marginRight: `0.5rem`,
                                                  }}
                                                />
                                                {docopsi}
                                              </div>
                                            )
                                          )}
                                        </>
                                      )}
                                      {docmc.data_type === "checkbox" && (
                                        <>
                                          {docmc.default.opsi.map(
                                            (docopsi, idxopsi) => (
                                              <div
                                                key={idxopsi}
                                                className="rounded w-full flex items-center my-auto px-2 py-1 mb-1"
                                              >
                                                <Checkbox
                                                  disabled
                                                  checked={
                                                    idxopsi ===
                                                    docmc.default.default
                                                  }
                                                  style={{
                                                    marginRight: `0.5rem`,
                                                  }}
                                                />
                                                {docopsi}
                                              </div>
                                            )
                                          )}
                                        </>
                                      )}
                                      {docmc.data_type === "date" && (
                                        <div className="flex w-full items-center bg-gray-100 justify-between rounded h-10 px-3">
                                          <p className="mb-0">{docmc.default}</p>
                                          <div>
                                            <CalendarOutlined></CalendarOutlined>
                                          </div>
                                        </div>
                                      )}
                                      {docmc.data_type === "paragraph" && (
                                        <div className="flex h-20 rounded border bg-gray-100 w-full px-3">
                                          {docmc.default}
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <div className="rounded border bg-gray-100 flex items-center w-full h-10 px-3">
                                      {docmc.default}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {doc.model_parts.length === 0 ? null : (
                            <Timeline style={{ marginTop: `1rem` }}>
                              {renderChildPartModel(doc.model_parts)}
                            </Timeline>
                          )}
                        </div>
                        <style jsx>
                          {`
                                                        .judulassettype::before{
                                                            content: '*';
                                                            color: red;
                                                        }
                                                        .judulsn::before{
                                                            content: '*';
                                                            color: red;
                                                        }
                                                    `}
                        </style>
                      </Panel>
                    );
                  })}
                </Collapse>
              )}

              {editpart && (
                <div className="shadow-md border p-8 flex flex-col rounded-md relative bg-green-400">
                  <div
                    className="absolute top-2 right-5 text-lg cursor-pointer"
                    onClick={() => {
                      seteditpart(false);
                    }}
                  >
                    x
                  </div>
                  <Form layout="vertical" initialValues={currentidmodel}>
                    <div className="flex mb-2">
                      <div className=" w-11/12 mr-3">
                        <Form.Item
                          name="id"
                          label="Nama Model"
                          rules={[
                            {
                              required: true,
                              message: "Nama Model wajib diisi",
                            },
                          ]}
                        >
                          <Select
                            defaultValue={currentidmodel}
                            notFoundContent={
                              fetchingpart ? <Spin size="small" /> : null
                            }
                            onSearch={(value) => {
                              setfetchingpart(true);

                              ModelsService.find(axiosClient, {
                                rows: 10,
                                name: value,
                              })
                                .then(({ data }) => {
                                  setmodeldata(data.data.data);
                                })
                                .catch(() => {
                                  setmodeldata([]);
                                })
                                .finally(() => {
                                  setfetchingpart(false);
                                });
                            }}
                            showSearch
                            optionFilterProp="children"
                            placeholder="Cari nama modul"
                            onChange={(value) => {
                              setcurrentidmodel((prev) => {
                                console.log("onSearch (prev): ", prev);

                                return value;
                              });
                            }}
                            name="id"
                            filterOption={(input, opt) =>
                              opt.children
                                .toLowerCase()
                                .indexOf(input.toLowerCase()) >= 0
                            }
                          >
                            {modeldata.map((doc, idx) => {
                              return (
                                <Select.Option key={doc.id} value={doc.id}>
                                  {doc.name}
                                </Select.Option>
                              );
                            })}
                          </Select>
                        </Form.Item>
                      </div>
                      <div
                        className="w-1/12 flex pt-2 my-auto items-center cursor-pointer"
                        onClick={() => {
                          setmodalcreatemodel(true);
                        }}
                      >
                        <PlusSquareTwoTone style={{ fontSize: `1.5rem` }} />
                      </div>
                    </div>
                    <hr />
                    <div className="flex mt-4 justify-end">
                      <div
                        className="flex items-center mr-4 hover:text-red-500 cursor-pointer"
                        onClick={() => {
                          seteditpart(false);
                          setcurrentidmodel("");
                        }}
                      >
                        <DeleteOutlined
                          style={{ fontSize: `1.25rem` }}
                        ></DeleteOutlined>
                      </div>
                      <Button
                        loading={loadinggetmodel}
                        type="primary"
                        onClick={() => {
                          seteditpart(false);
                          setloadinggetmodel(true);
                          fetch(
                            `${process.env.NEXT_PUBLIC_BACKEND_URL}/getModel?id=${currentidmodel}`,
                            {
                              method: `GET`,
                              headers: {
                                Authorization: JSON.parse(initProps),
                              },
                            }
                          )
                            .then((res) => res.json())
                            .then((res2) => {
                              // NOTE: state setmodelpartfielddata itu adalah array of GetModelData
                              setmodelpartfielddata((prev) => {
                                console.log("prev: ", prev);
                                var temp1 = prev;
                                var t = {};
                                for (var prop in res2.data) {
                                  if (prop === "model_columns") {
                                    t[prop] = res2.data[prop].map((doc, idx) => {
                                      if (
                                        doc.data_type === "dropdown" ||
                                        doc.data_type === "checkbox"
                                      ) {
                                        return {
                                          ...doc,
                                          default: JSON.parse(doc.default),
                                        };
                                      } else {
                                        return { ...doc };
                                      }
                                    });
                                  } else {
                                    t[prop] = res2.data[prop];
                                  }
                                }
                                temp1 = [...temp1, t];
                                console.log("temp1: ", temp1);
                                return temp1;
                              });
                              // setconcatpartvalue(res2.data.model_parts)
                              // setconcatparttrigger(prev => !prev)
                              setnewdata((prev) => {
                                var temp = prev;
                                const idxdata2 = temp.model_parts
                                  .map((doc3) => doc3.id)
                                  .indexOf(currentidmodel);
                                if (
                                  temp.model_parts.length === 0 ||
                                  idxdata2 === -1
                                ) {
                                  temp.model_parts.push({
                                    id: currentidmodel,
                                    quantity: 1,
                                  });
                                } else if (idxdata2 !== -1) {
                                  temp.model_parts.map((doc1) => {
                                    if (doc1.id === currentidmodel) {
                                      doc1.quantity = doc1.quantity + 1;
                                    }
                                  });
                                }
                                return temp;
                              });
                              setloadinggetmodel(false);
                              setcurrentidmodel("");
                            });
                        }}
                      >
                        Tambah
                      </Button>
                    </div>
                  </Form>
                </div>
              )}

              <Button
                disabled={disabledaddpart}
                type="dashed"
                onClick={() => {
                  seteditpart(true);
                }}
                className="w-full h-16"
              >
                + Tambah Part Model
              </Button>
            </div>
          )} */}
        </div>

        <Modal
          title={
            <div className="flex justify-between p-5 mt-5">
              <h1 className="font-bold text-xl">Form Tambah Model</h1>
              <div className="flex">
                <Button
                  type="default"
                  onClick={() => {
                    setmodalcreatemodel(false); /*console.log(newdata2)*/
                  }}
                  style={{ marginRight: `1rem` }}
                >
                  Batal
                </Button>
                <Button
                  type="primary"
                  disabled={disabledaddfield2 || !isAllowedToAddModel}
                  onClick={instanceForm2.submit}
                  loading={loadingcreatemodel}
                >
                  Simpan
                </Button>
              </div>
            </div>
          }
          visible={modalcreatemodel}
          footer={null}
          onCancel={() => {
            setmodalcreatemodel(false);
          }}
          width={900}
        >
          <div className="shadow-md border p-8 flex flex-col rounded-md mb-8">
            <Form
              form={instanceForm2}
              layout="vertical"
              onFinish={handleCreateModelinModel}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                <Form.Item name="asset_id" label="Asset Type">
                  <TreeSelect
                    style={{ marginRight: `1rem` }}
                    dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                    treeData={assetdata}
                    disabled={!isAllowedToGetAsset || !isAllowedToGetAssetList}
                    placeholder="Pilih Asset Type"
                    treeDefaultExpandAll
                    value={newdata2.asset_id}
                    onChange={(value, label, extra) => {
                      if (typeof value !== "undefined") {
                        onClickSelectAsset2(
                          extra.allCheckedNodes[0].node.props.id
                        );
                      } else {
                        onClickSelectAsset2(0);
                      }
                    }}
                    allowClear
                    showSearch
                    treeNodeFilterProp="title"
                    filterTreeNode={(search, item) => {
                      /** `showSearch`, `filterTreeNode`, and `treeNodeFilterProp` */
                      /** @see https://stackoverflow.com/questions/58499570/search-ant-design-tree-select-by-title */
                      return (
                        item.title
                          .toLowerCase()
                          .indexOf(search.toLowerCase()) >= 0
                      );
                    }}
                  />
                </Form.Item>
                <Form.Item
                  name="name"
                  label="Nama Model"
                  rules={[
                    {
                      required: true,
                      message: "Nama Model wajib diisi",
                    },
                  ]}
                >
                  <Input
                    name="name"
                    value={newdata2.name}
                    onChange={(e) => {
                      setnewdata2({ ...newdata2, name: e.target.value });
                    }}
                  />
                </Form.Item>
              </div>
              <Form.Item name="sku" label="SKU" className="w-full">
                <Input
                  onChange={(e) => {
                    setnewdata2({ ...newdata2, sku: e.target.value });
                  }}
                />
              </Form.Item>
              <Form.Item
                name="manufacturer_id"
                label="Manufacturer"
                rules={[
                  {
                    required: true,
                    message: "Manufacturer wajib diisi",
                  },
                ]}
              >
                <Select
                  placeholder="Pilih Manufacturer"
                  disabled={!isAllowedToGetManufacturers}
                  value={newdata2.manufacturer_id}
                  onChange={(value) => {
                    setnewdata2({ ...newdata2, manufacturer_id: value });
                  }}
                >
                  {manufdata.map((doc, idx) => {
                    return (
                      <Select.Option key={idx} value={doc.id}>
                        {doc.name}
                      </Select.Option>
                    );
                  })}
                </Select>
              </Form.Item>
              <Form.Item name="description" label="Deskripsi">
                <Input.TextArea
                  rows={4}
                  name="description"
                  value={newdata2.description}
                  onChange={(e) => {
                    setnewdata2({ ...newdata2, description: e.target.value });
                  }}
                />
              </Form.Item>
              <div className="flex mb-5">
                <Checkbox
                  style={{ marginRight: `0.5rem` }}
                  checked={newdata2.required_sn}
                  onChange={(e) => {
                    setnewdata2({ ...newdata2, required_sn: e.target.checked });
                  }}
                />{" "}
                Serial Number wajib ada
              </div>
              <div className="flex">
                <Checkbox
                  style={{ marginRight: `0.5rem` }}
                  onChange={(e) => {
                    setnewdata2({
                      ...newdata2,
                      is_consumable: e.target.checked,
                    });
                  }}
                  checked={newdata2.is_consumable}
                />{" "}
                Model Bulk
              </div>
            </Form>
          </div>
          <div className=" col-span-1 md:col-span-4 px-5 mb-8 flex flex-col">
            <div className="mb-5">
              <h1 className="font-bold text-xl">Spesifikasi Model</h1>
            </div>
            {/* {
                          loadingspec2 ?
                              <Spin />
                              :
                              <>
                                  {
                                      fielddataa.map((doc, idx) => {
                                          return (
                                              <div key={idx} className="shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md">
                                                  <div className="font-semibold mb-2">
                                                      {doc.name}
                                                      {fielddataa[idx].required ? <span className="judulField"></span> : null} <span className="text-gray-400 text-sm">({doc.data_type === "single" ? "Single Textbox" : doc.data_type.charAt(0).toUpperCase() + doc.data_type.slice(1)})</span>
                                                  </div>
                                                  <div className='w-full'>
                                                      {
                                                          doc.data_type.toLowerCase() === "dropdown" &&
                                                          <div className="flex flex-col">
                                                              <h1>Default hanya dipilih 1 (satu) dari beberapa opsi dibawah ini</h1>
                                                              {
                                                                  doc.default.opsi.map((docc, idxx) => (
                                                                      <div className="flex mb-3">
                                                                          <div className=" w-7 flex justify-center mr-5">
                                                                              <Checkbox onChange={(e) => {
                                                                                  if (e.target.checked === true) {
                                                                                      setfielddataa(prev => {
                                                                                          var temp = prev
                                                                                          temp[idx]["default"]["default"] = idxx
                                                                                          return temp
                                                                                      })
                                                                                  }
                                                                              }} />
                                                                          </div>
                                                                          <div className="w-10/12 mr-5">
                                                                              <Input style={{ marginRight: `0.5rem` }} defaultValue={docc} placeholder={`Masukkan opsi ke-${idxx + 1}`} disabled
                                                                              />
                                                                          </div>
                                                                      </div>
                                                                  ))
                                                              }
                                                          </div>
                                                      }
                                                      {
                                                          doc.data_type.toLowerCase() === 'number' &&
                                                          <InputNumber style={{ width: `30%` }} placeholder={`Masukkan default ${doc.name}`} onChange={(value) => {
                                                              setfielddataa(prev => {
                                                                  const temp = prev
                                                                  temp[idx]["default"] = `${value}`
                                                                  return temp
                                                              })
                                                              setconcatfieldtrigger2(prev => !prev)
                                                          }}></InputNumber>
                                                      }
                                                      {
                                                          doc.data_type.toLowerCase() === "paragraph" &&
                                                          <Input.TextArea rows={4} placeholder={`Masukkan default ${doc.name}`} onChange={(e) => {
                                                              setfielddataa(prev => {
                                                                  const temp = prev
                                                                  temp[idx]["default"] = e.target.value
                                                                  return temp
                                                              })
                                                              setconcatfieldtrigger2(prev => !prev)
                                                          }}></Input.TextArea>
                                                      }
                                                      {
                                                          doc.data_type.toLowerCase() === "checkbox" &&
                                                          <div className="flex flex-col">
                                                              <h1>Default dapat dipilih lebih dari 1 (satu) opsi dibawah ini</h1>
                                                              {
                                                                  doc.default.opsi.map((docc, idxx) => (
                                                                      <div className="flex mb-3">
                                                                          <Checkbox style={{ marginRight: `0.5rem` }} onChange={(e) => {
                                                                              if (e.target.checked === true) {
                                                                                  setfielddataa(prev => {
                                                                                      var temp = prev
                                                                                      temp[idx]["default"]["default"].push(idxx)
                                                                                      return temp
                                                                                  })
                                                                              }
                                                                          }} /> {docc}
                                                                      </div>
                                                                  ))
                                                              }
                                                          </div>
                                                      }
                                                      {
                                                          (doc.data_type.toLowerCase() === "string") &&
                                                          <Input placeholder={`Masukkan default ${doc.name}`} onChange={(e) => {
                                                              setfielddataa(prev => {
                                                                  const temp = prev
                                                                  temp[idx]["default"] = e.target.value
                                                                  return temp
                                                              })
                                                              setconcatfieldtrigger2(prev => !prev)
                                                          }}></Input>
                                                      }
                                                      {
                                                          (doc.data_type.toLowerCase() === "single") &&
                                                          <Input placeholder={`Masukkan default ${doc.name}`} onChange={(e) => {
                                                              setfielddataa(prev => {
                                                                  const temp = prev
                                                                  temp[idx]["default"] = e.target.value
                                                                  return temp
                                                              })
                                                              setconcatfieldtrigger2(prev => !prev)
                                                          }}></Input>
                                                      }
                                                      {
                                                          doc.data_type.toLowerCase() === "date" &&
                                                          <DatePicker placeholder={`Masukkan default ${doc.name}`} onChange={(value, dateString) => {
                                                              setfielddataa(prev => {
                                                                  const temp = prev
                                                                  temp[idx]["default"] = dateString
                                                                  return temp
                                                              })
                                                              setconcatfieldtrigger2(prev => !prev)
                                                          }}></DatePicker>
                                                      }
                                                  </div>
                                                  <style jsx>
                                                      {`
                                                          .judulField::before{
                                                              content: '*';
                                                              color: red;
                                                          }
                                                      `}
                                                  </style>
                                              </div>
                                          )
                                      })
                                  }
                              </>
                      } */}
            {loadingspec2 ? (
              <Spin />
            ) : (
              <>
                {fielddataa.map((doc, idx) => {
                  return (
                    <>
                      {addedfield3[idx] === true ? (
                        <div
                          key={idx}
                          className={`${pointevent2} shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md cursor-pointer`}
                          onClick={() => {
                            const temp = [...addedfield3];
                            temp[idx] = false;
                            for (var i = 0; i < temp.length; i++) {
                              if (i !== idx) {
                                temp[i] = true;
                              }
                            }
                            setaddedfield3(temp);
                            setcurrentfield2(fielddataa[idx]);
                            if (
                              doc.data_type === "dropdown" ||
                              doc.data_type === "checkbox"
                            ) {
                              setcurrentdropdownn2(doc.default.opsi);
                              setcd2part(doc.default.opsi);
                              setcurrentcheckeddropdownn2(doc.default.default);
                            }
                            if (
                              fielddataa[idx].data_type !== "dropdown" ||
                              fielddataa[idx].data_type !== "checkbox"
                            ) {
                              if (
                                fielddataa[idx].name !== "" &&
                                fielddataa[idx].data_type !== ""
                              ) {
                                setdisabledtambah2(false);
                              } else {
                                setdisabledtambah2(true);
                              }
                            } else {
                              if (
                                doc.default.opsi.some(
                                  (docopsi) => docopsi === ""
                                )
                              ) {
                                setdisabledtambah2(true);
                              } else {
                                setdisabledtambah2(false);
                              }
                            }
                            setdisabledaddfield2(true);
                            setpointevent2("pointer-events-none");
                          }}
                        >
                          <div className="font-semibold mb-2">
                            {doc.name}
                            {fielddataa[idx].required ? (
                              <span className="judulField"></span>
                            ) : null}{" "}
                            <span className="text-gray-400 text-sm">
                              (
                              {doc.data_type === "single"
                                ? "Single Textbox"
                                : doc.data_type.charAt(0).toUpperCase() +
                                  doc.data_type.slice(1)}
                              {doc.data_type === "paragraph" && ` Text`})
                            </span>
                          </div>
                          <div className="rounded border w-full pl-3 py-2 flex items-center my-auto">
                            {doc.data_type === "checkbox" ||
                            doc.data_type === "dropdown" ||
                            doc.data_type === "checkbox" ||
                            doc.data_type === "dropdown" ? (
                              <>
                                {doc.data_type === "dropdown" && (
                                  <div className="flex flex-col w-full">
                                    {doc.default.opsi.map((dok, idk) => {
                                      return (
                                        <div
                                          key={idk}
                                          className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                        >
                                          <p className="mb-0">{dok}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                {doc.data_type === "checkbox" && (
                                  <div className="flex flex-col w-full">
                                    {doc.default.opsi.map((dok, idk) => {
                                      return (
                                        <div
                                          key={idk}
                                          className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                        >
                                          <p className="mb-0">{dok}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                                {doc.data_type === "date" && (
                                  <div className="flex justify-between w-full px-3">
                                    <p className="mb-0">{doc.default}</p>
                                    <div>
                                      <CalendarOutlined></CalendarOutlined>
                                    </div>
                                  </div>
                                )}
                                {doc.data_type === "paragraph" && (
                                  <div className="flex h-20">{doc.default}</div>
                                )}
                              </>
                            ) : (
                              <p className="mb-0">{doc.default}</p>
                            )}
                          </div>
                          <style jsx>
                            {`
                                                  .judulField::before{
                                                      content: '*';
                                                      color: red;
                                                  }
                                              `}
                          </style>
                        </div>
                      ) : (
                        <div
                          key={idx}
                          className="shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md"
                        >
                          <Form layout="vertical" initialValues={currentfield2}>
                            <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                              <Form.Item
                                name="name"
                                label="Nama Field"
                                rules={[
                                  {
                                    required: true,
                                    message: "Nama Field wajib diisi",
                                  },
                                ]}
                              >
                                <Input
                                  required
                                  name="name"
                                  onChange={(e) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      name: e.target.value,
                                    });
                                    if (e.target.value === "") {
                                      setdisabledtambah2(true);
                                    } else if (
                                      e.target.value !== "" &&
                                      currentfield2.data_type !== "" &&
                                      currentdropdownn2.every(
                                        (doca, idxa) => doca !== ""
                                      )
                                    ) {
                                      setdisabledtambah2(false);
                                    }
                                  }}
                                />
                              </Form.Item>
                              <Form.Item
                                name="data_type"
                                label="Tipe Field"
                                rules={[
                                  {
                                    required: true,
                                    message: "Tipe Field wajib diisi",
                                  },
                                ]}
                              >
                                <Select
                                  placeholder="Pilih Tipe Field"
                                  onChange={(value) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      data_type: value,
                                    });
                                    if (
                                      value === "dropdown" ||
                                      value === "checkbox"
                                    ) {
                                      if (
                                        currentdropdownn2.every(
                                          (doca, idxa) => doca !== ""
                                        )
                                      ) {
                                        setdisabledtambah2(false);
                                      } else {
                                        setdisabledtambah2(true);
                                      }
                                    } else {
                                      setdisabledtambah2(false);
                                    }
                                    if (value === "dropdown") {
                                      setcurrentcheckeddropdownn2("");
                                      setcurrentdropdownn2(["", ""]);
                                      setcd2part(["", ""]);
                                      setdisabledtambah2(true);
                                    }
                                    if (value === "checkbox") {
                                      setcurrentcheckeddropdownn2([]);
                                      setcurrentdropdownn2(["", ""]);
                                      setcd2part(["", ""]);
                                      setdisabledtambah2(true);
                                    }
                                  }}
                                  name="data_type"
                                >
                                  <Select.Option value={"dropdown"}>
                                    Dropdown
                                  </Select.Option>
                                  <Select.Option value={"number"}>
                                    Number
                                  </Select.Option>
                                  <Select.Option value={"paragraph"}>
                                    Paragraph Text
                                  </Select.Option>
                                  <Select.Option value={"checkbox"}>
                                    Checkbox
                                  </Select.Option>
                                  <Select.Option value={"single"}>
                                    Single Textbox
                                  </Select.Option>
                                  <Select.Option value={"date"}>
                                    Date
                                  </Select.Option>
                                </Select>
                              </Form.Item>
                            </div>
                            <Form.Item name="default" label="Default">
                              {currentfield2.data_type.toLowerCase() ===
                              "dropdown" ? (
                                <div className="flex flex-col">
                                  <h1>
                                    Default hanya dipilih 1 (satu) dari beberapa
                                    opsi dibawah ini
                                  </h1>
                                  {currentdropdownn2.map((doc, idxx) => (
                                    <div className="flex mb-3">
                                      <div className="w-7 flex items-center">
                                        <Checkbox
                                          checked={
                                            currentcheckeddropdownn2 === idxx
                                              ? true
                                              : false
                                          }
                                          onChange={(e) => {
                                            if (e.target.checked === true) {
                                              setcurrentcheckeddropdownn2(idxx);
                                            }
                                          }}
                                        ></Checkbox>
                                      </div>
                                      <div className="w-10/12 mr-5">
                                        <Input
                                          style={{ marginRight: `0.5rem` }}
                                          defaultValue={doc}
                                          placeholder={`Masukkan opsi ke-${
                                            idxx + 1
                                          }`}
                                          onChange={(e) => {
                                            setcurrentdropdownn2((prev) => {
                                              const temp = prev;
                                              temp[idxx] = e.target.value;
                                              return temp;
                                            });
                                            setcd2part((prev) => {
                                              const temp = prev;
                                              temp[idxx] = e.target.value;
                                              return temp;
                                            });
                                            if (
                                              e.target.value !== "" &&
                                              currentdropdownn2.every(
                                                (doca, idxa) => doca !== ""
                                              ) &&
                                              currentfield2.name !== ""
                                            ) {
                                              setdisabledtambah2(false);
                                            } else if (
                                              e.target.value === "" ||
                                              currentfield2.name === ""
                                            ) {
                                              setdisabledtambah2(true);
                                            }
                                          }}
                                        />
                                      </div>
                                      <div
                                        className="w-1/12 flex justify-around"
                                        onClick={() => {
                                          setcurrentdropdownn2([]);
                                          setcdparttrigger((prev) => !prev);
                                          setcdpartidx(idxx);
                                        }}
                                      >
                                        <Button type="danger">-</Button>
                                      </div>
                                    </div>
                                  ))}
                                  <div className="mx-auto my-3">
                                    <Button
                                      onClick={() => {
                                        setcurrentdropdownn2([
                                          ...currentdropdownn2,
                                          "",
                                        ]);
                                        setcd2part([...cd2part, ""]);
                                        setdisabledtambah2(true);
                                      }}
                                    >
                                      + Tambah Opsi
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                              {currentfield2.data_type.toLowerCase() ===
                              "checkbox" ? (
                                <div className="flex flex-col">
                                  <h1>
                                    Default dapat dipilih lebih dari 1 (satu)
                                    opsi dibawah ini
                                  </h1>
                                  {currentdropdownn2.map((doc, idxx) => {
                                    const idxchecked =
                                      currentcheckeddropdownn2.includes(idxx);
                                    return (
                                      <div className="flex mb-3">
                                        <div className="w-7 flex items-center">
                                          <Checkbox
                                            defaultChecked={idxchecked}
                                            onChange={(e) => {
                                              if (e.target.checked === true) {
                                                setcurrentcheckeddropdownn2(
                                                  (prev) => {
                                                    var temp = prev;
                                                    temp.push(idxx);
                                                    return temp;
                                                  }
                                                );
                                              } else {
                                                setcurrentcheckeddropdownn2(
                                                  (prev) => {
                                                    var temp = prev;
                                                    const index =
                                                      temp.indexOf(idxx);
                                                    temp.splice(index, 1);
                                                    return temp;
                                                  }
                                                );
                                              }
                                            }}
                                          ></Checkbox>
                                        </div>
                                        <div className="w-10/12 mr-5">
                                          <Input
                                            style={{ marginRight: `0.5rem` }}
                                            defaultValue={doc}
                                            placeholder={`Masukkan opsi ke-${
                                              idxx + 1
                                            }`}
                                            onChange={(e) => {
                                              setcurrentdropdownn2((prev) => {
                                                const temp = prev;
                                                temp[idxx] = e.target.value;
                                                return temp;
                                              });
                                              setcd2part((prev) => {
                                                const temp = prev;
                                                temp[idxx] = e.target.value;
                                                return temp;
                                              });
                                              if (
                                                e.target.value !== "" &&
                                                currentdropdownn2.every(
                                                  (doca, idxa) => doca !== ""
                                                ) &&
                                                currentfield2.name !== ""
                                              ) {
                                                setdisabledtambah2(false);
                                              } else if (
                                                e.target.value === "" ||
                                                currentfield2.name === ""
                                              ) {
                                                setdisabledtambah2(true);
                                              }
                                            }}
                                          />
                                        </div>
                                        <div
                                          className="w-1/12 flex justify-around"
                                          onClick={() => {
                                            setcurrentdropdownn2([]);
                                            setcdparttrigger((prev) => !prev);
                                            setcdpartidx(idxx);
                                          }}
                                        >
                                          <Button type="danger">-</Button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                  <div className="mx-auto my-3">
                                    <Button
                                      onClick={() => {
                                        setcurrentdropdownn2([
                                          ...currentdropdownn2,
                                          "",
                                        ]);
                                        setcd2part([...cd2part, ""]);
                                        setdisabledtambah2(true);
                                      }}
                                    >
                                      + Tambah Opsi
                                    </Button>
                                  </div>
                                </div>
                              ) : null}
                              {currentfield2.data_type.toLowerCase() ===
                                "number" && (
                                <InputNumber
                                  style={{ width: `30%` }}
                                  defaultValue={fielddataa[idx].default}
                                  placeholder={`Masukkan default ${currentfield2.name}`}
                                  onChange={(value) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      default: `${value}`,
                                    });
                                  }}
                                ></InputNumber>
                              )}
                              {currentfield2.data_type.toLowerCase() ===
                                "paragraph" && (
                                <Input.TextArea
                                  rows={4}
                                  placeholder={`Masukkan default ${currentfield2.name}`}
                                  defaultValue={fielddataa[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input.TextArea>
                              )}
                              {currentfield2.data_type.toLowerCase() ===
                                "string" && (
                                <Input
                                  placeholder={`Masukkan default ${currentfield2.name}`}
                                  defaultValue={fielddataa[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input>
                              )}
                              {currentfield2.data_type.toLowerCase() ===
                                "single" && (
                                <Input
                                  placeholder={`Masukkan default ${currentfield2.name}`}
                                  defaultValue={fielddataa[idx].default}
                                  onChange={(e) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      default: e.target.value,
                                    });
                                  }}
                                ></Input>
                              )}
                              {currentfield2.data_type.toLowerCase() ===
                                "date" && (
                                <DatePicker
                                  style={{ width: `30%` }}
                                  placeholder={`Masukkan default ${currentfield2.name}`}
                                  onChange={(value, dateString) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      default: dateString,
                                    });
                                  }}
                                ></DatePicker>
                              )}
                            </Form.Item>
                            <hr />
                            <div className="flex mt-4 justify-end">
                              <Popconfirm
                                placement="bottom"
                                title={`Apakah anda yakin ingin menghapus field ${
                                  doc.name === "" ? "ini" : doc.name
                                }?`}
                                okText="Ya"
                                cancelText="Tidak"
                                onConfirm={() => {
                                  setfielddataa((prev) =>
                                    prev.filter((_, idxx) => idxx !== idx)
                                  );
                                  setnewdata2((prev) => {
                                    var temp = prev;
                                    temp.model_columns =
                                      temp.model_columns.filter(
                                        (docxx, idxx) => docxx.id !== doc.id
                                      );
                                    return temp;
                                  });
                                  setaddedfield3((prev) => {
                                    prev.splice(idx, 1);
                                    return prev;
                                  });
                                  setdisabledaddfield2(false);
                                  setpointevent2("");
                                }}
                              >
                                <div className="flex items-center mr-4 hover:text-red-500 cursor-pointer">
                                  <DeleteOutlined
                                    style={{
                                      fontSize: `1.25rem`,
                                    }}
                                  ></DeleteOutlined>
                                </div>
                              </Popconfirm>
                              <div className=" flex items-center mr-4">
                                <Checkbox
                                  checked={currentfield2.required}
                                  style={{ marginRight: `0.5rem` }}
                                  onChange={(e) => {
                                    setcurrentfield2({
                                      ...currentfield2,
                                      required: e.target.checked,
                                    });
                                  }}
                                />{" "}
                                Required
                              </div>
                              <Button
                                disabled={disabledtambah2}
                                type="primary"
                                onClick={() => {
                                  if (
                                    currentfield2.data_type === "dropdown" ||
                                    currentfield2.data_type === "checkbox"
                                  ) {
                                    setidxdropdowntrigger3(idx);
                                    setvaluedropdowntrigger3((prev) => !prev);
                                  }
                                  const temp = fielddataa;
                                  temp[idx] = currentfield2;
                                  setfielddataa(temp);
                                  setaddedfieldidx3(idx);
                                  setaddedfieldtrigger3((prev) => !prev);
                                  setconcatfieldtrigger2((prev) => !prev);
                                  setdisabledaddfield2(false);
                                  setpointevent2("");
                                }}
                              >
                                Tambah
                              </Button>
                            </div>
                          </Form>
                        </div>
                      )}
                    </>
                  );
                })}
              </>
            )}
            {fielddataa2.map((doc, idx) => {
              return (
                <>
                  {addedfield2[idx] === true ? (
                    <div
                      key={idx}
                      className={`${pointevent2} shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md cursor-pointer`}
                      onClick={() => {
                        const temp = [...addedfield2];
                        temp[idx] = false;
                        for (var i = 0; i < temp.length; i++) {
                          if (i !== idx) {
                            temp[i] = true;
                          }
                        }
                        setaddedfield2(temp);
                        setcurrentfield2(fielddataa2[idx]);
                        if (
                          doc.data_type === "dropdown" ||
                          doc.data_type === "checkbox"
                        ) {
                          setcurrentdropdownn2(doc.default.opsi);
                          setcd2part(doc.default.opsi);
                          setcurrentcheckeddropdownn2(doc.default.default);
                        }
                        if (
                          fielddataa2[idx].data_type !== "dropdown" ||
                          fielddataa2[idx].data_type !== "checkbox"
                        ) {
                          if (
                            fielddataa2[idx].name !== "" &&
                            fielddataa2[idx].data_type !== ""
                          ) {
                            setdisabledtambah2(false);
                          } else {
                            setdisabledtambah2(true);
                          }
                        } else {
                          if (
                            doc.default.opsi.some((docopsi) => docopsi === "")
                          ) {
                            setdisabledtambah2(true);
                          } else {
                            setdisabledtambah2(false);
                          }
                        }
                        setdisabledaddfield2(true);
                        setpointevent2("pointer-events-none");
                      }}
                    >
                      <div className="font-semibold mb-2">
                        {doc.name}
                        {fielddataa2[idx].required ? (
                          <span className="judulField"></span>
                        ) : null}{" "}
                        <span className="text-gray-400 text-sm">
                          (
                          {doc.data_type === "single"
                            ? "Single Textbox"
                            : doc.data_type.charAt(0).toUpperCase() +
                              doc.data_type.slice(1)}
                          {doc.data_type === "paragraph" && ` Text`})
                        </span>
                      </div>
                      <div className="rounded border w-full pl-3 py-2 flex items-center my-auto">
                        {doc.data_type === "checkbox" ||
                        doc.data_type === "dropdown" ||
                        doc.data_type === "checkbox" ||
                        doc.data_type === "dropdown" ? (
                          <>
                            {doc.data_type === "dropdown" && (
                              <div className="flex flex-col w-full">
                                {doc.default.opsi.map((dok, idk) => {
                                  return (
                                    <div
                                      key={idk}
                                      className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                    >
                                      <p className="mb-0">{dok}</p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {doc.data_type === "checkbox" && (
                              <div className="flex flex-col w-full">
                                {doc.default.opsi.map((dok, idk) => {
                                  return (
                                    <div
                                      key={idk}
                                      className="rounded border mb-1 w-3/12 py-1 pl-3 flex items-center flex-wrap my-auto"
                                    >
                                      <p className="mb-0">{dok}</p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {doc.data_type === "date" && (
                              <div className="flex justify-between w-full px-3">
                                <p className="mb-0">{doc.default}</p>
                                <div>
                                  <CalendarOutlined></CalendarOutlined>
                                </div>
                              </div>
                            )}
                            {doc.data_type === "paragraph" && (
                              <div className="flex h-20">{doc.default}</div>
                            )}
                          </>
                        ) : (
                          <p className="mb-0">{doc.default}</p>
                        )}
                      </div>
                      <style jsx>
                        {`
                                                          .judulField::before{
                                                              content: '*';
                                                              color: red;
                                                          }
                                                      `}
                      </style>
                    </div>
                  ) : (
                    <div
                      key={idx}
                      className="shadow-md border p-8 mx-3 md:mx-8 mb-5 flex flex-col rounded-md"
                    >
                      <Form layout="vertical" initialValues={currentfield2}>
                        <div className="grid grid-cols-1 md:grid-cols-2 space-x-2">
                          <Form.Item
                            name="name"
                            label="Nama Field"
                            rules={[
                              {
                                required: true,
                                message: "Nama Field wajib diisi",
                              },
                            ]}
                          >
                            <Input
                              required
                              name="name"
                              onChange={(e) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  name: e.target.value,
                                });
                                if (e.target.value === "") {
                                  setdisabledtambah2(true);
                                } else if (
                                  e.target.value !== "" &&
                                  currentfield2.data_type !== "" &&
                                  currentdropdownn2.every(
                                    (doca, idxa) => doca !== ""
                                  )
                                ) {
                                  setdisabledtambah2(false);
                                }
                              }}
                            />
                          </Form.Item>
                          <Form.Item
                            name="data_type"
                            label="Tipe Field"
                            rules={[
                              {
                                required: true,
                                message: "Tipe Field wajib diisi",
                              },
                            ]}
                          >
                            <Select
                              placeholder="Pilih Tipe Field"
                              onChange={(value) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  data_type: value,
                                });
                                if (
                                  value === "dropdown" ||
                                  value === "checkbox"
                                ) {
                                  if (
                                    currentdropdownn2.every(
                                      (doca, idxa) => doca !== ""
                                    )
                                  ) {
                                    setdisabledtambah2(false);
                                  } else {
                                    setdisabledtambah2(true);
                                  }
                                } else {
                                  setdisabledtambah2(false);
                                }
                                if (value === "dropdown") {
                                  setcurrentcheckeddropdownn2("");
                                  setcurrentdropdownn2(["", ""]);
                                  setcd2part(["", ""]);
                                  setdisabledtambah2(true);
                                }
                                if (value === "checkbox") {
                                  setcurrentcheckeddropdownn2([]);
                                  setcurrentdropdownn2(["", ""]);
                                  setcd2part(["", ""]);
                                  setdisabledtambah2(true);
                                }
                              }}
                              name="data_type"
                            >
                              <Select.Option value={"dropdown"}>
                                Dropdown
                              </Select.Option>
                              <Select.Option value={"number"}>
                                Number
                              </Select.Option>
                              <Select.Option value={"paragraph"}>
                                Paragraph Text
                              </Select.Option>
                              <Select.Option value={"checkbox"}>
                                Checkbox
                              </Select.Option>
                              <Select.Option value={"single"}>
                                Single Textbox
                              </Select.Option>
                              <Select.Option value={"date"}>Date</Select.Option>
                            </Select>
                          </Form.Item>
                        </div>
                        <Form.Item name="default" label="Default">
                          {currentfield2.data_type.toLowerCase() ===
                          "dropdown" ? (
                            <div className="flex flex-col">
                              <h1>
                                Default hanya dipilih 1 (satu) dari beberapa
                                opsi dibawah ini
                              </h1>
                              {currentdropdownn2.map((doc, idxx) => (
                                <div className="flex mb-3">
                                  <div className="w-7 flex items-center">
                                    <Checkbox
                                      checked={
                                        currentcheckeddropdownn2 === idxx
                                          ? true
                                          : false
                                      }
                                      onChange={(e) => {
                                        if (e.target.checked === true) {
                                          setcurrentcheckeddropdownn2(idxx);
                                        }
                                      }}
                                    ></Checkbox>
                                  </div>
                                  <div className="w-10/12 mr-5">
                                    <Input
                                      style={{ marginRight: `0.5rem` }}
                                      defaultValue={doc}
                                      placeholder={`Masukkan opsi ke-${
                                        idxx + 1
                                      }`}
                                      onChange={(e) => {
                                        setcurrentdropdownn2((prev) => {
                                          const temp = prev;
                                          temp[idxx] = e.target.value;
                                          return temp;
                                        });
                                        setcd2part((prev) => {
                                          const temp = prev;
                                          temp[idxx] = e.target.value;
                                          return temp;
                                        });
                                        if (
                                          e.target.value !== "" &&
                                          currentdropdownn2.every(
                                            (doca, idxa) => doca !== ""
                                          ) &&
                                          currentfield2.name !== ""
                                        ) {
                                          setdisabledtambah2(false);
                                        } else if (
                                          e.target.value === "" ||
                                          currentfield2.name === ""
                                        ) {
                                          setdisabledtambah2(true);
                                        }
                                      }}
                                    />
                                  </div>
                                  <div
                                    className="w-1/12 flex justify-around"
                                    onClick={() => {
                                      setcurrentdropdownn2([]);
                                      setcdparttrigger((prev) => !prev);
                                      setcdpartidx(idxx);
                                    }}
                                  >
                                    <Button type="danger">-</Button>
                                  </div>
                                </div>
                              ))}
                              <div className="mx-auto my-3">
                                <Button
                                  onClick={() => {
                                    setcurrentdropdownn2([
                                      ...currentdropdownn2,
                                      "",
                                    ]);
                                    setcd2part([...cd2part, ""]);
                                    setdisabledtambah2(true);
                                  }}
                                >
                                  + Tambah Opsi
                                </Button>
                              </div>
                            </div>
                          ) : null}
                          {currentfield2.data_type.toLowerCase() ===
                          "checkbox" ? (
                            <div className="flex flex-col">
                              <h1>
                                Default dapat dipilih lebih dari 1 (satu) opsi
                                dibawah ini
                              </h1>
                              {currentdropdownn2.map((doc, idxx) => {
                                const idxchecked =
                                  currentcheckeddropdownn2.includes(idxx);
                                return (
                                  <div className="flex mb-3">
                                    <div className="w-7 flex items-center">
                                      <Checkbox
                                        defaultChecked={idxchecked}
                                        onChange={(e) => {
                                          if (e.target.checked === true) {
                                            setcurrentcheckeddropdownn2(
                                              (prev) => {
                                                var temp = prev;
                                                temp.push(idxx);
                                                return temp;
                                              }
                                            );
                                          } else {
                                            setcurrentcheckeddropdownn2(
                                              (prev) => {
                                                var temp = prev;
                                                const index =
                                                  temp.indexOf(idxx);
                                                temp.splice(index, 1);
                                                return temp;
                                              }
                                            );
                                          }
                                        }}
                                      ></Checkbox>
                                    </div>
                                    <div className="w-10/12 mr-5">
                                      <Input
                                        style={{ marginRight: `0.5rem` }}
                                        defaultValue={doc}
                                        placeholder={`Masukkan opsi ke-${
                                          idxx + 1
                                        }`}
                                        onChange={(e) => {
                                          setcurrentdropdownn2((prev) => {
                                            const temp = prev;
                                            temp[idxx] = e.target.value;
                                            return temp;
                                          });
                                          setcd2part((prev) => {
                                            const temp = prev;
                                            temp[idxx] = e.target.value;
                                            return temp;
                                          });
                                          if (
                                            e.target.value !== "" &&
                                            currentdropdownn2.every(
                                              (doca, idxa) => doca !== ""
                                            ) &&
                                            currentfield2.name !== ""
                                          ) {
                                            setdisabledtambah2(false);
                                          } else if (
                                            e.target.value === "" ||
                                            currentfield2.name === ""
                                          ) {
                                            setdisabledtambah2(true);
                                          }
                                        }}
                                      />
                                    </div>
                                    <div
                                      className="w-1/12 flex justify-around"
                                      onClick={() => {
                                        setcurrentdropdownn2([]);
                                        setcdparttrigger((prev) => !prev);
                                        setcdpartidx(idxx);
                                      }}
                                    >
                                      <Button type="danger">-</Button>
                                    </div>
                                  </div>
                                );
                              })}
                              <div className="mx-auto my-3">
                                <Button
                                  onClick={() => {
                                    setcurrentdropdownn2([
                                      ...currentdropdownn2,
                                      "",
                                    ]);
                                    setcd2part([...cd2part, ""]);
                                    setdisabledtambah2(true);
                                  }}
                                >
                                  + Tambah Opsi
                                </Button>
                              </div>
                            </div>
                          ) : null}
                          {currentfield2.data_type.toLowerCase() ===
                            "number" && (
                            <InputNumber
                              style={{ width: `30%` }}
                              defaultValue={fielddataa2[idx].default}
                              placeholder={`Masukkan default ${currentfield2.name}`}
                              onChange={(value) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  default: `${value}`,
                                });
                              }}
                            ></InputNumber>
                          )}
                          {currentfield2.data_type.toLowerCase() ===
                            "paragraph" && (
                            <Input.TextArea
                              rows={4}
                              placeholder={`Masukkan default ${currentfield2.name}`}
                              defaultValue={fielddataa2[idx].default}
                              onChange={(e) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  default: e.target.value,
                                });
                              }}
                            ></Input.TextArea>
                          )}
                          {currentfield2.data_type.toLowerCase() ===
                            "string" && (
                            <Input
                              placeholder={`Masukkan default ${currentfield2.name}`}
                              defaultValue={fielddataa2[idx].default}
                              onChange={(e) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  default: e.target.value,
                                });
                              }}
                            ></Input>
                          )}
                          {currentfield2.data_type.toLowerCase() ===
                            "single" && (
                            <Input
                              placeholder={`Masukkan default ${currentfield2.name}`}
                              defaultValue={fielddataa2[idx].default}
                              onChange={(e) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  default: e.target.value,
                                });
                              }}
                            ></Input>
                          )}
                          {currentfield2.data_type.toLowerCase() === "date" && (
                            <DatePicker
                              style={{ width: `30%` }}
                              placeholder={`Masukkan default ${currentfield2.name}`}
                              onChange={(value, dateString) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  default: dateString,
                                });
                              }}
                            ></DatePicker>
                          )}
                        </Form.Item>
                        <hr />
                        <div className="flex mt-4 justify-end">
                          <Popconfirm
                            placement="bottom"
                            title={`Apakah anda yakin ingin menghapus field ${
                              doc.name === "" ? "ini" : doc.name
                            }?`}
                            okText="Ya"
                            cancelText="Tidak"
                            onConfirm={() => {
                              setfielddataa2((prev) =>
                                prev.filter((_, idxx) => idxx !== idx)
                              );
                              setnewdata2((prev) => {
                                var temp = prev;
                                temp.model_columns = temp.model_columns.filter(
                                  (_, idxx) => idxx !== fielddataa.length + idx
                                );
                                return temp;
                              });
                              setaddedfield2((prev) => {
                                prev.splice(idx, 1);
                                return prev;
                              });
                              setdisabledaddfield2(false);
                              setpointevent("");
                            }}
                          >
                            <div className="flex items-center mr-4 hover:text-red-500 cursor-pointer">
                              <DeleteOutlined
                                style={{
                                  fontSize: `1.25rem`,
                                }}
                              ></DeleteOutlined>
                            </div>
                          </Popconfirm>
                          <div className=" flex items-center mr-4">
                            <Checkbox
                              checked={currentfield2.required}
                              style={{ marginRight: `0.5rem` }}
                              onChange={(e) => {
                                setcurrentfield2({
                                  ...currentfield2,
                                  required: e.target.checked,
                                });
                              }}
                            />{" "}
                            Required
                          </div>
                          <Button
                            disabled={disabledtambah2}
                            type="primary"
                            onClick={() => {
                              if (
                                currentfield2.data_type === "dropdown" ||
                                currentfield2.data_type === "checkbox"
                              ) {
                                setidxdropdowntrigger2(idx);
                                setvaluedropdowntrigger2((prev) => !prev);
                              }
                              const temp = fielddataa2;
                              temp[idx] = currentfield2;
                              setfielddataa2(temp);
                              setaddedfieldidx2(idx);
                              setaddedfieldtrigger2((prev) => !prev);
                              setconcatfieldtrigger2((prev) => !prev);
                              setdisabledaddfield2(false);
                              setpointevent2("");
                            }}
                          >
                            Tambah
                          </Button>
                        </div>
                      </Form>
                    </div>
                  )}
                </>
              );
            })}
            <div className="w-full flex justify-center mt-5">
              <Button
                type="dashed"
                disabled={disabledaddfield2}
                style={{ width: `80%`, height: `4rem` }}
                onClick={onClickAddField2}
              >
                + Tambah Spesifikasi Model
              </Button>
            </div>
          </div>
        </Modal>

        <AccessControl hasPermission={MANUFACTURER_ADD}>
          <Modal
            title={
              <div className="flex justify-between p-5 mt-5">
                <h1 className="font-bold text-xl">Form Tambah Manufacturer</h1>
                <div className="flex">
                  <Button
                    type="default"
                    onClick={() => {
                      setmodalmanuf(false);
                    }}
                    style={{ marginRight: `1rem` }}
                  >
                    Batal
                  </Button>
                  <Button
                    type="primary"
                    disabled={disabledmanuf || !isAllowedToAddManufacturer}
                    onClick={handleAddManufacturer}
                    loading={loadingmanuf}
                  >
                    Simpan
                  </Button>
                </div>
              </div>
            }
            visible={modalmanuf}
            footer={null}
            onCancel={() => {
              setmodalmanuf(false);
            }}
            width={900}
          >
            <div className="flex flex-col mb-3">
              <div className="flex flex-col mb-3">
                <p className="mb-0">
                  Nama Manufacturer <span className="namamanu"></span>
                </p>
                <Input
                  value={datamanuf.name}
                  placeholder="Masukkan Nama Manufacturer"
                  onChange={(e) => {
                    e.target.value === ""
                      ? setdisabledmanuf(true)
                      : setdisabledmanuf(false);
                    setdatamanuf({ name: e.target.value });
                  }}
                ></Input>
                <style jsx>
                  {`
                                    .namamanu::before{
                                        content: '*';
                                        color: red;
                                    }
                                `}
                </style>
              </div>
            </div>
          </Modal>
        </AccessControl>
      </AccessControl>
    </Layout>
  );
};

export async function getServerSideProps({ req, res }) {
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
  const resources = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/detailProfile`,
    {
      method: `GET`,
      headers: {
        Authorization: JSON.parse(initProps),
      },
    }
  );
  const resjson = await resources.json();
  const dataProfile = resjson;

  return {
    props: {
      initProps,
      dataProfile,
      sidemenu: "82",
    },
  };
}

export default ModelsCreate;
