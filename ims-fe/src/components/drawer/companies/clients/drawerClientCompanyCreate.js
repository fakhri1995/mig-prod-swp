import { LoadingOutlined } from "@ant-design/icons";
import { Spin, Switch, notification } from "antd";
import moment from "moment";
// import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

import { useAxiosClient } from "hooks/use-axios-client";

import { getBase64 } from "lib/helper";

import { CompanyService } from "apis/company";

import ButtonSys from "../../../button";
import {
  CameraIconSvg,
  ClockIconSvg,
  EmailIconSvg,
  FaxIconSvg,
  LogoutIconSvg,
  NotesIconSvg,
  PkpIconSvg,
  RefreshIconSvg,
  SquarePlusIconSvg,
  WebIconSvg,
} from "../../../icon";
import {
  DateNotRequired, // DateRequired,
  InputNotRequired,
  InputRequired,
  TimeNotRequired, // RadioRequired,
  // TreeSelectRequired,
} from "../../../input";
import { H2, Label, Text } from "../../../typography";
import DrawerCore from "../../drawerCore";

/** Hardcoded company ID untuk Mitramas Infosys Global */
const MIG_COMPANY_ID = 1;

const DrawerCreateClient = ({
  title,
  visible,
  // onClose,
  // children,
  buttonOkText,
  initProps,
  onvisible,
  onSucceed,
  // displaydata,
}) => {
  // const rt = useRouter();
  const axiosClient = useAxiosClient();
  const [createdata, setcreatedata] = useState({
    parent_id: MIG_COMPANY_ID,
    name: "",
    address: "",
    phone_number: "",
    image_logo: "",
    company_logo: null, // File | null
    singkatan: "",
    tanggal_pkp: null,
    penanggung_jawab: "",
    npwp: "",
    fax: "",
    email: "",
    website: "",
    latitude: "",
    longitude: "",
    radius: null,
    check_in_time: null,
    autocheckout: null,
  });
  // const [treedata, settreedata] = useState([]);
  const [lokasiloading, setlokasiloading] = useState(false);
  const [loadingfoto, setloadingfoto] = useState(false);
  const [dynamicattr, setdynamicattr] = useState({
    email: false,
    website: false,
    npwp: false,
    fax: false,
    tanggal_pkp: false,
    check_in_time: false,
    autocheckout: false,
  });
  const [disabledsave, setdisabledsave] = useState(true);
  const [disabledtrigger, setdisabledtrigger] = useState(-1);
  const [warningphonenumber, setwarningphonenumber] = useState(false);
  const [warningemail, setwarningemail] = useState(false);

  const onChangeInput = (e) => {
    setcreatedata({
      ...createdata,
      [e.target.name]: e.target.value,
    });
    setdisabledtrigger((prev) => prev + 1);
  };
  const onChangeInputNotRequired = (e) => {
    setcreatedata({
      ...createdata,
      [e.target.name]: e.target.value,
    });
  };
  // const onChangeTreeselect = (value, label, extra) => {
  //   // console.log("onChangeTreeSelect: ", value);
  //   setcreatedata({
  //     ...createdata,
  //     parent_id: value,
  //   });
  // };
  const onchangeDate = (date, datestring) => {
    setcreatedata({ ...createdata, tanggal_pkp: datestring });
  };
  const onChangeGambar = async (e) => {
    setloadingfoto(true);

    const blobFile = e.target.files[0];
    const base64Data = await getBase64(blobFile);

    setcreatedata({
      ...createdata,
      image_logo: base64Data,
      company_logo: blobFile,
    });

    setloadingfoto(false);
  };

  const handleCreateCompany = () => {
    const createPayload = { ...createdata };
    if ("image_logo" in createPayload) {
      delete createPayload["image_logo"];
    }

    if (
      /(^\d+$)/.test(createdata.phone_number) === false ||
      /(\-)|(^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$)/.test(
        createdata.email
      ) === false
    ) {
      // console.log(new RegExp(/(^\d+$)/).test(createdata.phone_number))
      if (createdata.email === "") {
        setlokasiloading(true);
        CompanyService.addCompany(axiosClient, createPayload, "client")
          .then((response) => {
            const res2 = response.data;
            setlokasiloading(false);
            if (res2.success) {
              notification["success"]({
                message: res2.message,
                duration: 3,
              });
              setcreatedata({
                parent_id: MIG_COMPANY_ID,
                name: "",
                address: "",
                phone_number: "",
                image_logo: "",
                company_logo: null,
                singkatan: "",
                tanggal_pkp: null,
                penanggung_jawab: "",
                npwp: "",
                fax: "",
                email: "",
                latitude: "",
                longitude: "",
                radius: null,
                website: "",
              });
              setdynamicattr({
                email: false,
                website: false,
                npwp: false,
                fax: false,
                tanggal_pkp: false,
                check_in_time: false,
                autocheckout: false,
              });
              setwarningphonenumber(false);
              setwarningemail(false);
              onvisible(false);
              if (typeof onSucceed === "function") {
                onSucceed?.call(null);
              }
            } else {
              notification["error"]({
                message: res2.message,
                duration: 3,
              });
            }
          })
          .catch((error) => {
            setlokasiloading(false);
            let errorMessage = "Terjadi kesalahan";

            if (error.response) {
              // kalau server balikin pesan
              errorMessage =
                error.response.data?.message ||
                `Error ${error.response.status}`;
            } else if (error.request) {
              // request terkirim tapi gak ada response
              errorMessage = "Tidak ada response dari server";
            } else {
              // error di konfigurasi axios / JS
              errorMessage = error.message;
            }
            notification["error"]({
              message: errorMessage,
              duration: 3,
            });
          });
      } else {
        new RegExp(/(^\d+$)/).test(createdata.phone_number) === false
          ? setwarningphonenumber(true)
          : setwarningphonenumber(false);
        new RegExp(
          /(\-)|(^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$)/
        ).test(createdata.email) === false
          ? setwarningemail(true)
          : setwarningemail(false);
        setdisabledsave(true);
      }
    } else {
      setlokasiloading(true);
      CompanyService.addCompany(axiosClient, createPayload, "client")
        .then((response) => {
          const res2 = response.data;
          setlokasiloading(false);
          if (res2.success) {
            notification["success"]({
              message: res2.message,
              duration: 3,
            });
            setcreatedata({
              parent_id: MIG_COMPANY_ID,
              name: "",
              address: "",
              phone_number: "",
              image_logo: "",
              company_logo: null,
              singkatan: "",
              tanggal_pkp: null,
              penanggung_jawab: "",
              npwp: "",
              fax: "",
              email: "",
              website: "",
              latitude: "",
              longitude: "",
              radius: null,
              check_in_time: null,
              autocheckout: null,
            });
            setdynamicattr({
              email: false,
              website: false,
              npwp: false,
              fax: false,
              tanggal_pkp: false,
              check_in_time: false,
              autocheckout: false,
            });
            setwarningphonenumber(false);
            setwarningemail(false);
            onvisible(false);
            if (typeof onSucceed === "function") {
              onSucceed?.call(null);
            }
          } else {
            notification["error"]({
              message: res2.message,
              duration: 3,
            });
          }
        })
        .catch((error) => {
          setlokasiloading(false);
          let errorMessage = "Terjadi kesalahan";

          if (error.response) {
            // kalau server balikin pesan
            errorMessage =
              error.response.data?.message || `Error ${error.response.status}`;
          } else if (error.request) {
            // request terkirim tapi gak ada response
            errorMessage = "Tidak ada response dari server";
          } else {
            // error di konfigurasi axios / JS
            errorMessage = error.message;
          }
          notification["error"]({
            message: errorMessage,
            duration: 3,
          });
        });
    }
  };
  // useEffect(() => {
  //   fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/getClientCompanyList`, {
  //     method: `GET`,
  //     headers: {
  //       Authorization: JSON.parse(initProps),
  //     },
  //   })
  //     .then((res) => res.json())
  //     .then((res2) => {
  //       settreedata([res2.data]);
  //     });
  // }, [lokasiloading]);
  useEffect(() => {
    if (disabledtrigger !== -1) {
      if (
        createdata.name !== "" &&
        createdata.address !== "" &&
        createdata.phone_number !== "" &&
        createdata.penanggung_jawab !== ""
      ) {
        setdisabledsave(false);
      } else {
        setdisabledsave(true);
      }
    }
  }, [disabledtrigger]);

  return (
    <DrawerCore
      title={title}
      visible={visible}
      onClose={() => {
        setcreatedata({
          parent_id: MIG_COMPANY_ID,
          name: "",
          address: "",
          phone_number: "",
          image_logo: "",
          singkatan: "",
          tanggal_pkp: null,
          penanggung_jawab: "",
          npwp: "",
          fax: "",
          email: "",
          website: "",
          latitude: "",
          longitude: "",
          radius: null,
          check_in_time: null,
          autocheckout: null,
        });
        setdynamicattr({
          email: false,
          website: false,
          npwp: false,
          fax: false,
          tanggal_pkp: false,
          check_in_time: false,
          autocheckout: false,
        });
        setwarningphonenumber(false);
        setwarningemail(false);
        setdisabledsave(true);
        onvisible(false);
      }}
      buttonOkText={buttonOkText}
      onClick={handleCreateCompany}
      disabled={disabledsave}
    >
      <Spin spinning={lokasiloading}>
        <div className="flex flex-col">
          <div className="mb-8">
            <p className="mb-0 text-red-500 text-xs italic">
              *Informasi ini harus diisi
            </p>
          </div>
          <div className="mb-5 flex">
            <div className="mr-2">
              {createdata.image_logo === "" ? (
                <div className="w-20 h-20 rounded-full bg-gray-400 flex justify-center items-center">
                  <CameraIconSvg size={20} color={`#ffffff`} />
                </div>
              ) : (
                <img
                  src={createdata.image_logo}
                  className="object-contain w-20 h-20 rounded-full"
                  alt=""
                />
              )}
            </div>
            <div className="flex flex-col w-9/12 px-3">
              <div className="mb-5">
                <Text>
                  Unggah gambar JPG/PNG dari komputer Anda (Max. 5 MB)
                </Text>
              </div>
              <div className="flex justify-end items-end">
                <ButtonSys type="primaryInput" onChangeGambar={onChangeGambar}>
                  {loadingfoto ? (
                    <LoadingOutlined
                      rev={""}
                      style={{ marginRight: `0.5rem` }}
                    />
                  ) : (
                    <RefreshIconSvg size={15} color={`#ffffff`} />
                  )}
                  Atur Ulang
                </ButtonSys>
              </div>
            </div>
          </div>
          <div className="flex flex-col mb-5">
            {/* <TreeSelectRequired
              name="parent_id"
              onChangeTreeselect={onChangeTreeselect}
              label="Induk Lokasi"
              treeData={treedata}
            /> */}
            <InputRequired
              name="name"
              onChangeInput={onChangeInput}
              label="Nama"
            ></InputRequired>
            <InputRequired
              name="singkatan"
              onChangeInput={onChangeInput}
              label="Singkatan"
            ></InputRequired>
            <InputRequired
              name="address"
              onChangeInput={onChangeInput}
              label="Alamat Lokasi"
            ></InputRequired>
            <InputRequired
              name="phone_number"
              onChangeInput={onChangeInput}
              label="Nomor Telepon"
            ></InputRequired>
            {warningphonenumber && (
              <p className=" text-red-500 text-sm mb-3 -mt-3 mx-3">
                Nomor Telepon harus angka
              </p>
            )}
            <InputRequired
              name="penanggung_jawab"
              onChangeInput={onChangeInput}
              label="Penanggung Jawab (PIC)"
            ></InputRequired>
            <InputNotRequired
              name="lat_address"
              onChangeInput={onChangeInputNotRequired}
              label="Latitude"
            ></InputNotRequired>
            <InputNotRequired
              name="long_address"
              onChangeInput={onChangeInputNotRequired}
              label="Longitude"
            ></InputNotRequired>
            <InputNotRequired
              name="range_radius"
              onChangeInput={onChangeInputNotRequired}
              label="Radius (meter)"
            ></InputNotRequired>
            {dynamicattr.email && (
              <>
                <InputNotRequired
                  name="email"
                  onChangeInput={onChangeInputNotRequired}
                  label="Email"
                ></InputNotRequired>
                {warningemail && (
                  <p className=" text-red-500 text-sm mb-3 -mt-3 mx-3">
                    Email belum diisi dengan benar
                  </p>
                )}
              </>
            )}
            {dynamicattr.website && (
              <InputNotRequired
                name="website"
                onChangeInput={onChangeInputNotRequired}
                label="Website"
              ></InputNotRequired>
            )}
            {dynamicattr.npwp && (
              <InputNotRequired
                name="npwp"
                onChangeInput={onChangeInputNotRequired}
                label="NPWP"
              ></InputNotRequired>
            )}
            {dynamicattr.fax && (
              <InputNotRequired
                name="fax"
                onChangeInput={onChangeInputNotRequired}
                label="Fax"
              ></InputNotRequired>
            )}
            {dynamicattr.tanggal_pkp && (
              <DateNotRequired
                name="tanggal_pkp"
                onChangeDate={onchangeDate}
                label="Tanggal PKP"
                defaultValue={
                  createdata.tanggal_pkp === null
                    ? null
                    : moment(createdata.tanggal_pkp)
                }
              ></DateNotRequired>
            )}
            {dynamicattr.check_in_time && (
              <TimeNotRequired
                name="check_in_time"
                onChangeTime={(time, timestring) => {
                  setcreatedata({
                    ...createdata,
                    check_in_time: timestring,
                  });
                }}
                label="Jam Masuk"
                defaultValue={
                  createdata.check_in_time === null
                    ? null
                    : moment(createdata.check_in_time)
                }
                format="HH:mm:ss"
              ></TimeNotRequired>
            )}
          </div>
          <div className="mb-5 flex flex-col">
            <div className="mb-3">
              <Label>Informasi Tambahan</Label>
            </div>
            {!dynamicattr.email && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <EmailIconSvg size={18} color={`#808080`} />
                  <p>Email</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, email: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.website && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <WebIconSvg size={18} color={`#808080`} />
                  <p>Website</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, website: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.npwp && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <NotesIconSvg size={18} color={`#808080`} />
                  <p>NPWP</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, npwp: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.fax && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FaxIconSvg size={18} color={`#808080`} />
                  <p>Fax</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, fax: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.tanggal_pkp && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <PkpIconSvg size={18} color={`#808080`} />
                  <p>Tanggal PKP</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, tanggal_pkp: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.check_in_time && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ClockIconSvg size={18} color={`#808080`} />
                  <p>Jam Masuk</p>
                </div>
                <div
                  className="cursor-pointer"
                  onClick={() => {
                    setdynamicattr({ ...dynamicattr, check_in_time: true });
                  }}
                >
                  <SquarePlusIconSvg size={18} color={`#808080`} />
                </div>
              </div>
            )}
            {!dynamicattr.autocheckout && (
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-2">
                  <LogoutIconSvg size={18} color={`#808080`} />
                  <p>Auto Check-Out</p>
                </div>
                <Switch
                  checked={createdata.autocheckout}
                  onChange={(checked) => {
                    setcreatedata({
                      ...createdata,
                      autocheckout: Number(checked),
                    });
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </Spin>
    </DrawerCore>
  );
};

export default DrawerCreateClient;
