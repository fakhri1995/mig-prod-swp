import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Form, Input, Select, Table, notification } from "antd";
import parse from "html-react-parser";
import moment from "moment";
import { useRouter } from "next/router";
import { Dispatch, FC, SetStateAction, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";

import ButtonSys from "components/button";
import DrawerAnnouncement from "components/drawer/announcement/drawerAnnouncement";
import { AccessControl } from "components/features/AccessControl";
import { ArrowLeftIconSvg } from "components/icon";

import { useAccessControl } from "contexts/access-control";

import { useAxiosClient } from "hooks/use-axios-client";

import { formatDateToLocale } from "lib/date-utils";
import {
  ANNOUNCEMENTS_GET,
  ANNOUNCEMENT_DELETE,
  ANNOUNCEMENT_GET,
  ANNOUNCEMENT_UPDATE,
} from "lib/features";
import { generateStaticAssetUrl, notificationError } from "lib/helper";

import { AnnouncementService, IAnnouncementPayload } from "apis/announcement";

interface IAnnouncementMessageSection {
  initProps?: string;
  announcementId: number;
  isAdminPage?: boolean;
  setShowDeleteModal?: Dispatch<SetStateAction<boolean>>;
}

export const AnnouncementMessageSection: FC<IAnnouncementMessageSection> = ({
  initProps,
  announcementId,
  isAdminPage,
  setShowDeleteModal,
}) => {
  /**
   * Dependencies
   */
  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetAnnouncement = hasPermission(ANNOUNCEMENT_GET);
  const isAllowedToDeleteAnnouncement = hasPermission(ANNOUNCEMENT_DELETE);
  const isAllowedToUpdateAnnouncement = hasPermission(ANNOUNCEMENT_UPDATE);

  const router = useRouter();
  const axiosClient = useAxiosClient();
  const queryClient = useQueryClient();

  /**
   * States
   */
  const [isShowDrawer, setShowDrawer] = useState(false);
  const [currentData, setCurrentData] = useState<IAnnouncementPayload>();

  const {
    data: dataAnnouncement,
    isLoading: loadingAnnouncement,
    refetch: refetchAnnouncement,
  } = useQuery(
    [ANNOUNCEMENT_GET, announcementId],
    () =>
      AnnouncementService.getAnnouncement(
        isAllowedToGetAnnouncement,
        axiosClient,
        announcementId
      ),
    {
      enabled: isAllowedToGetAnnouncement && !!announcementId,
      select: (response) => response.data.data,
      // onSuccess: (data) => setDataAnnouncements(data.data),
      onError: (error) => {
        notificationError({
          message: "Gagal mendapatkan detail announcement.",
        });
      },
    }
  );

  const onOpenEditDrawer = () => {
    setShowDrawer(true);
    setCurrentData({
      _method: "PUT",
      id: announcementId,
      title: dataAnnouncement.title,
      text: dataAnnouncement.text,
      publish_type: "pending",
      publish_at: dataAnnouncement.publish_at,
      thumbnail_image: dataAnnouncement.thumbnail_image,
    });
  };

  return (
    <div className="mig-platform grid grid-cols-1 space-y-5">
      <div className="flex justify-between items-center">
        <button
          onClick={() => router.back()}
          className="flex gap-1 items-center bg-transparent hover:opacity-70"
        >
          <ArrowLeftIconSvg size={20} />
          <p>Kembali</p>
        </button>

        {!!isAdminPage && (
          <div className="flex gap-2">
            <ButtonSys
              onClick={() => setShowDeleteModal(true)}
              type={"default"}
              color="danger"
              disabled={!isAllowedToDeleteAnnouncement}
            >
              <div className="flex gap-2 items-center">
                <DeleteOutlined color="#BF4A40" />
                <p>Hapus</p>
              </div>
            </ButtonSys>

            {!dataAnnouncement?.is_publish && (
              <ButtonSys
                onClick={onOpenEditDrawer}
                type={"default"}
                color="mono50"
                disabled={!isAllowedToUpdateAnnouncement}
              >
                <div className="flex gap-2 items-center">
                  <EditOutlined color="#808080" />
                  <p>Edit Pesan</p>
                </div>
              </ButtonSys>
            )}
          </div>
        )}
      </div>
      <hr />
      <div className="flex gap-2 items-center">
        <h1 className="font-medium text-2xl">{dataAnnouncement?.title}</h1>
        {dataAnnouncement?.is_publish ? (
          moment().diff(moment(dataAnnouncement?.publish_at), "days") <= 2 ? (
            <div className="bg-primary100 px-3 py-0.5 rounded-md text-white mig-caption--bold">
              Baru
            </div>
          ) : null
        ) : (
          <div className="bg-mono50 px-3 py-0.5 rounded-md text-white mig-caption--bold">
            Terjadwal
          </div>
        )}
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <p className="">
          <span className="text-mono50">Oleh: </span>
          <span className="font-medium">
            {isAdminPage
              ? dataAnnouncement?.user?.name
              : dataAnnouncement?.user?.position}
          </span>
        </p>
        <p className="text-mono50">
          {formatDateToLocale(
            dataAnnouncement?.publish_at as unknown as Date,
            "dd MMM yyyy, HH:mm"
          )}
        </p>
      </div>
      {dataAnnouncement?.thumbnail_image?.link &&
      dataAnnouncement?.thumbnail_image?.link !=
        "staging/Announcement/mig-announce-logo.png" ? (
        <img
          src={generateStaticAssetUrl(dataAnnouncement?.thumbnail_image?.link)}
          alt={dataAnnouncement?.thumbnail_image?.description}
          className="lg:h-96 bg-cover object-cover rounded-md shadow-lg"
        />
      ) : (
        <div
          className="md:w-3/5 h-60 bg-backdrop rounded flex flex-col items-center 
              justify-center py-10 px-6"
        >
          <img
            src="/mig.png"
            style={{ width: "10rem", mixBlendMode: "luminosity" }}
          />
        </div>
      )}
      <div className="py-4 parsed">
        {dataAnnouncement?.text ? parse(dataAnnouncement?.text) : ""}
      </div>

      {isAdminPage && (
        <AccessControl hasPermission={ANNOUNCEMENT_UPDATE}>
          <DrawerAnnouncement
            initProps={initProps}
            visible={isShowDrawer}
            onvisible={setShowDrawer}
            data={currentData}
            setData={setCurrentData}
          />
        </AccessControl>
      )}
    </div>
  );
};
