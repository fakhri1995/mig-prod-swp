import {
  CameraOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
  ReloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Input, Select, Spin, UploadProps, notification } from "antd";
import { Button, Form, Modal, Radio, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import type { RcFile, UploadChangeParam } from "antd/lib/upload";
import type { AxiosError } from "axios";
import moment from "moment";
import { FC, useCallback, useEffect, useState } from "react";

import DrawerCore from "components/drawer/drawerCore";

import { useGeolocationAPI } from "hooks/use-geolocation-api";

import {
  getBase64,
  notificationError,
  notificationSuccess,
  notificationWarning,
} from "lib/helper";

import { useGetAttendeeInfo, useToggleCheckInCheckOut } from "apis/attendance";
import { useNominatimReverseGeocode } from "apis/nominatim";

import { AttendanceStaffWebcamModal } from ".";

/**
 * Component AttendanceStaffCheckInDrawer's props.
 */
export interface IAttendanceStaffCheckInDrawer {
  visible: boolean;
  onClose: () => void;
  token: string;
  idCompany: number;
}

/**
 * Component AttendanceStaffCheckInDrawer
 */
export const AttendanceStaffCheckInDrawer: FC<
  IAttendanceStaffCheckInDrawer
> = ({ visible, onClose, token, idCompany }) => {
  const [form] = Form.useForm();

  const { attendeeStatus } = useGetAttendeeInfo();
  const { mutate: toggleCheckInCheckOut, isLoading: checkInOutLoading } =
    useToggleCheckInCheckOut();
  const [workFrom, setWorkFrom] = useState("WFO");
  const [placementDisable, setPlacementDisable] = useState(true);
  const [placement, setPlacement] = useState(null);
  const { position, isPermissionBlocked } = useGeolocationAPI();
  const [currentPosition, setCurrentPosition] = useState(null);
  const [statusPosition, setStatusPosition] = useState(null);
  const [distance, setDistance] = useState(null);
  const [companyRadius, setCompanyRadius] = useState(null);
  /** Field: Lokasi saat ini */
  const { data: locationDisplayName, isLoading: locationDisplayNameLoading } =
    useNominatimReverseGeocode(currentPosition);

  const [uploadPictureLoading, setUploadPictureLoading] = useState(false);

  /** Uploaded file object. Wrapped as RcFile. Used as payload. */
  const [uploadedEvidencePicture, setUploadedEvidencePicture] = useState<
    RcFile | Blob | File
  >(null);

  /** Toggle preview modal on and off. */
  const [isPreviewEvidencePicture, setIsPreviewEvidencePicutre] =
    useState(false);

  /** Either empty string or long long string (base64) from a file (`uploadedEvidencePicture`). */
  const [previewEvidencePictureData, setPreviewEvidencePictureData] =
    useState("");

  const [fileList, setFileList] = useState<UploadFile<RcFile>[]>([]);
  const onUploadChange = useCallback(
    ({ file }: UploadChangeParam<UploadFile<RcFile>>) => {
      setUploadPictureLoading(file.status === "uploading");

      if (file.status !== "removed") {
        setFileList([file]);
      }
    },
    []
  );

  const [isWebcamModalShown, setIsWebcamModalShown] = useState(false);

  /**
   * Validating uploaded file before finally attached to the paylaod.
   *
   * - Size max 5 MiB
   * - File type should satisfy ["image/png", "image/jpeg"]
   */
  const formatDistance = (distance) => {
    if (distance < 1000) {
      return `${Math.round(distance)} m`;
    } else {
      return `${(distance / 1000).toFixed(2)} km`;
    }
  };
  // useEffect(() => {
  //   if (attendeeStatus == "checkin") {
  //     setPlacementDisable(false);
  //   } else {
  //     setPlacementDisable(true);
  //   }
  // }, [attendeeStatus]);

  const fetchDataWithPosition = async (pos) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/checkRadius`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: JSON.parse(token),
          },
          body: JSON.stringify({
            long: pos.coords.longitude,
            lat: pos.coords.latitude,
          }),
        }
      );

      const data = await res.json();

      if (data.data.status.includes("IN_RANGE")) {
        setStatusPosition("IN_RANGE");
      } else {
        setStatusPosition("OUT_OF_RANGE");
      }

      setDistance(data.data.distance);
      setCompanyRadius(data.data.company_radius);
    } catch (error) {
      console.log(error);
    }
  };
  const beforeUploadEvidencePicture = useCallback<
    Pick<UploadProps, "beforeUpload">["beforeUpload"]
  >((uploadedFile) => {
    const allowedFileTypes = ["image/png", "image/jpeg"];
    if (!allowedFileTypes.includes(uploadedFile.type)) {
      return Upload.LIST_IGNORE;
    }

    const fileSizeInMb = Number.parseFloat(
      (uploadedFile.size / 1024 / 1024).toFixed(4)
    );
    if (fileSizeInMb > 5) {
      notificationError({
        message: "File size exceeds the requirement limit!",
      });
      return Upload.LIST_IGNORE;
    }

    setUploadedEvidencePicture(uploadedFile);
  }, []);

  const onRemoveEvidencePicture = useCallback(() => {
    setFileList([]);
    setUploadedEvidencePicture(null);
  }, []);

  const onPreviewEvidencePicture = useCallback(async () => {
    const previewImageData = (await getBase64(
      uploadedEvidencePicture
    )) as string;

    setPreviewEvidencePictureData(previewImageData);
    setIsPreviewEvidencePicutre(true);
  }, [uploadedEvidencePicture]);

  const onFormSubmitted = useCallback(
    (value: {
      work_from?: "WFO" | "WFH";
      evidence_image?: string;
      subcompany: number;
    }) => {
      // console.log("upload evidence picture ", uploadedEvidencePicture);
      toggleCheckInCheckOut(
        {
          evidence: uploadedEvidencePicture,
          geo_loc: locationDisplayName || "",
          lat: position?.coords.latitude.toString(),
          long: position?.coords.longitude.toString(),
          wfo: value?.work_from === "WFO" ? 1 : 0,
          company_id: value?.subcompany,
          attendance_code_id: null,
        },
        {
          onSuccess: (response) => {
            if (response.data.success) {
              setUploadedEvidencePicture(null);
              setPreviewEvidencePictureData("");
              setFileList([]);
              setStatusPosition(null);
              setDistance(null);
              setCompanyRadius(null);
              form.resetFields();
              onClose();

              notificationSuccess({ message: response.data.message });
            } else {
              notificationWarning({
                message: response.data.message,
                duration: 2,
              });
            }
          },
          onError: (error: AxiosError<any, any>) => {
            const errorMessage = error.response.data.message;
            const actualErrorMessage =
              "errorInfo" in errorMessage
                ? errorMessage["errorInfo"].pop()
                : errorMessage;

            notificationError({ message: actualErrorMessage });
          },
        }
      );
    },
    [uploadedEvidencePicture]
  );

  const onWebcamModalFinished = useCallback((result: string) => {
    /**
     * 1. Set uploaded evidence picture
     * 2. Set uploaded evidence picture data (base64) for preview purpose
     */
    (async () => {
      const base64ToBlob = await (await fetch(result)).blob();

      const fileLastModifiedTimestamp = Date.now();
      const fileName = `capture_${fileLastModifiedTimestamp}.jpeg`;

      const blobFile = new File([base64ToBlob], "webcam_picture.jpeg", {
        type: "image/jpeg",
        lastModified: fileLastModifiedTimestamp,
      });

      // Update the image preview component
      setFileList([
        {
          uid: fileLastModifiedTimestamp.toString(),
          name: fileName,
          status: "done",
          url: result,
        },
      ]);
      // Update File payload
      setUploadedEvidencePicture(blobFile);
      // Set preview base64 data
      setPreviewEvidencePictureData(result);

      // close the modal
      setIsWebcamModalShown(false);
    })();
  }, []);

  const handleChangeWorkFrom = (e) => {
    if (e.target.value == "WFH") {
      setPlacementDisable(false);
    } else {
      if (placement == null) {
        setPlacementDisable(true);
      }
    }
    setWorkFrom(e.target.value);
  };

  const refreshLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // console.log("New Position:", pos);
        // let data = {
        //   coords: {
        //     latitude: '-6.2298',
        //     longitude: ' 106.8512'
        //   }
        // }
        setCurrentPosition(pos);
        // panggil API lagi pakai posisi baru
        fetchDataWithPosition(pos);
      },
      (err) => {
        console.log(err);
        notificationWarning({
          message: "Gagal mengambil lokasi terbaru",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleChangePlacement = (value) => {
    setPlacement(value);
    setPlacementDisable(false);
  };

  useEffect(() => {
    if (visible) {
      setStatusPosition(null);
      setDistance(null);
      setCompanyRadius(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCurrentPosition(pos);
          fetchDataWithPosition(pos);
        },
        (err) => {
          console.log(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    }
  }, [visible]);

  useEffect(() => {
    if (visible && isPermissionBlocked) {
      Modal.error({
        centered: true,
        title: "Attention!",
        content: (
          <p>
            Please allow the browser to access your current location by clicking{" "}
            <strong>Allow</strong> on the Popup that appears top left.
          </p>
        ),
        okText: "Back",
        onOk: () => onClose(),
        onCancel: () => onClose(),
        closable: true,
      });
      return;
    }
  }, [visible, isPermissionBlocked]);

  const drawerTitleAndButtonContent =
    attendeeStatus === "checkout" ? "Check In" : "Check Out";
  const evidencePictureLabel =
    attendeeStatus === "checkout"
      ? "Proof of Attendance"
      : "Proof of Check Out";

  return (
    <>
      <DrawerCore
        title={drawerTitleAndButtonContent}
        buttonOkText={drawerTitleAndButtonContent}
        visible={visible}
        onClose={onClose}
        onClick={() => form.submit()}
        disabled={
          uploadPictureLoading ||
          uploadedEvidencePicture === null ||
          checkInOutLoading
          // placementDisable
        }
      >
        <div className="space-y-6">
          {!isPermissionBlocked && (
            <>
              {/* Required field information */}
              <Form form={form} onFinish={onFormSubmitted} layout="vertical">
                {/* Location */}
                <div className="p-3 bg-neutrals50 rounded-[10px] mb-4">
                  <h4 className="mig-body mb-1">My Current Location</h4>
                  {locationDisplayNameLoading && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <Spin
                        indicator={
                          <LoadingOutlined
                            style={{ fontSize: 20, color: "#ff4d4f" }}
                            spin
                          />
                        }
                      />
                      <div>
                        <div>Sedang mendeteksi lokasi Anda…</div>
                        <div style={{ fontSize: 12, color: "#888" }}>
                          Pastikan GPS dan izin lokasi telah diaktifkan.
                        </div>
                      </div>
                    </div>
                  )}
                  {statusPosition == "IN_RANGE" && (
                    <div
                      style={{
                        backgroundColor: "#E6F4EA",
                        padding: 16,
                        borderRadius: 16,
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginBottom: 4,
                        }}
                      >
                        <CheckCircleFilled
                          size={28}
                          color="#34A853"
                          style={{ marginRight: 8, color: "#34A853" }}
                        />

                        <span
                          style={{
                            fontSize: 16,
                            fontWeight: 600,
                            color: "#2E7D32",
                          }}
                        >
                          Di dalam area presensi
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: 14,
                          color: "#444",
                        }}
                      >
                        Jarak dari lokasi: {formatDistance(distance)}
                      </div>
                    </div>
                  )}
                  {statusPosition == "OUT_OF_RANGE" && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: "#F9E3E1",
                          padding: 16,
                          borderRadius: 16,
                          width: "100%",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            marginBottom: 4,
                          }}
                        >
                          <CloseCircleFilled
                            size={28}
                            color="#E53935"
                            style={{ marginRight: 8, color: "#E53935" }}
                          />

                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#B71C1C",
                            }}
                          >
                            Di luar area presensi
                          </span>
                        </div>

                        <div
                          style={{
                            fontSize: 14,
                            color: "#333",
                          }}
                        >
                          Jarak: {formatDistance(distance)} · Batas radius:{" "}
                          {companyRadius} m
                        </div>

                        <div
                          style={{
                            fontSize: 13,
                            color: "#777",
                            marginTop: 2,
                          }}
                        >
                          Terakhir dicek: {moment().format("HH:mm")}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={refreshLocation}
                        style={{
                          backgroundColor: "#F2F2F2",
                          padding: "12px 16px",
                          borderRadius: 12,
                          alignSelf: "flex-start",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <ReloadOutlined
                          size={18}
                          color="#555"
                          style={{ marginRight: 8 }}
                        />

                        <span
                          style={{
                            fontSize: 16,
                            color: "#555",
                            fontWeight: 500,
                          }}
                        >
                          Refresh Lokasi
                        </span>
                      </button>
                    </div>
                  )}

                  {!locationDisplayNameLoading ? (
                    <p className="text-mono30 placeholder-gray-900 disabled:bg-transparent font-bold border-none p-0">
                      {locationDisplayName || ""}
                    </p>
                  ) : (
                    <Spin size="large" />
                  )}

                  {/* <Form.Item
                    name="current_location"
                    label="My Current Location">
                    {!locationDisplayNameLoading ? (
                      <Input
                        disabled
                        placeholder={locationDisplayName || ""}
                        className="text-mono30 placeholder-gray-900 disabled:bg-transparent font-bold border-none p-0"
                      />
                    ) : (
                      <Spin />
                    )}
                  </Form.Item> */}
                </div>

                {/* Kerja Dari: hanya tampilkan ketika Check In */}
                {attendeeStatus === "checkout" &&
                  statusPosition === "IN_RANGE" && (
                    <Form.Item
                      name="work_from"
                      label="Work From"
                      required
                      initialValue="WFO"
                    >
                      <Radio.Group
                        onChange={handleChangeWorkFrom}
                        disabled={uploadPictureLoading}
                      >
                        <Radio value="WFO">WFO</Radio>
                        <Radio value="WFH">WFH</Radio>
                      </Radio.Group>
                    </Form.Item>
                  )}
                {/* {workFrom == "WFO" && attendeeStatus === "checkout" && (
                  <Form.Item
                    name="subcompany"
                    label={"Select Placement"}
                    required
                  >
                    <Select
                      onChange={handleChangePlacement}
                      placeholder={"Select Placement"}
                    >
                      {dataListCompany?.map((data) => (
                        <Select.Option key={data.id} value={data.id}>
                          {data.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                )} */}

                {/* Bukti Kehadran */}
                {statusPosition === "IN_RANGE" && (
                  <Form.Item
                    name="evidence_image"
                    label={evidencePictureLabel}
                    required
                  >
                    <div className="flex flex-col">
                      <div className="relative">
                        {/* Gunakan camera */}
                        <div className="flex items-center">
                          <Button
                            className="mig-button mig-button--outlined-primary self-start"
                            onClick={() => {
                              setIsWebcamModalShown(true);
                            }}
                          >
                            <CameraOutlined />
                            Take Photo
                          </Button>

                          {/* <span className="mig-caption--medium text-mono50">
                          or
                        </span> */}
                        </div>

                        {/* Upload from file */}
                        {/* <Upload
                        capture
                        listType="picture"
                        name="file"
                        accept="image/png, image/jpeg"
                        maxCount={1}
                        beforeUpload={beforeUploadEvidencePicture}
                        onRemove={onRemoveEvidencePicture}
                        onPreview={onPreviewEvidencePicture}
                        disabled={uploadPictureLoading}
                        fileList={fileList}
                        onChange={onUploadChange}
                      >
                        <Button className="mig-button mig-button--outlined-primary absolute top-0 right-0">
                          <UploadOutlined />
                          Upload Photo
                        </Button>
                      </Upload> */}
                      </div>

                      <em className="text-mono50 mt-2">
                        Upload JPEG File (Max. 5 MB)
                      </em>
                    </div>
                  </Form.Item>
                )}
              </Form>
            </>
          )}
        </div>
      </DrawerCore>
      <Modal
        title={
          attendeeStatus === "checkout"
            ? "Proof of Attendance"
            : "Proof of Check Out"
        }
        visible={isPreviewEvidencePicture}
        footer={null}
        onCancel={() => setIsPreviewEvidencePicutre(false)}
        centered
      >
        <img alt="Preview Evidence Picture" src={previewEvidencePictureData} />
      </Modal>

      <AttendanceStaffWebcamModal
        visible={isWebcamModalShown}
        onCancel={() => setIsWebcamModalShown(false)}
        onOk={onWebcamModalFinished}
      />
    </>
  );
};
