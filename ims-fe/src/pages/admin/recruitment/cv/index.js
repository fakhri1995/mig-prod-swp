import { Button, Modal, notification } from "antd";
import {
  NumberParam,
  StringParam,
  useQueryParams,
  withDefault,
} from "next-query-params";
import { useRouter } from "next/router";
import QueryString from "qs";
import { useState } from "react";
import { useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import { ModalDelete } from "components/modal/modalConfirmation";

import { useAccessControl } from "contexts/access-control";

import { RECRUITMENTS_AI_PENDING_GET, RECRUITMENT_APPROVE } from "lib/features";

import ButtonSys from "../../../../components/button";
import EducationInfoCard from "../../../../components/cards/resume/educationinfo/EducationInfoCard";
import EvaluationCard from "../../../../components/cards/resume/evaluation/EvaluationCard";
import ExperienceInfoCard from "../../../../components/cards/resume/experienceinfo/ExperienceInfoCard";
import LanguageCard from "../../../../components/cards/resume/language/LanguageCard";
import NeedToReviewCard from "../../../../components/cards/resume/needtoreview/NeedToReviewCard";
import PersonalInfoCard from "../../../../components/cards/resume/personalinfo/PersonalInfoCard";
import ProjectInfoCard from "../../../../components/cards/resume/projectinfo/ProjectInfoCard";
import SkillCard from "../../../../components/cards/resume/skill/SkillCard";
import ToolsCard from "../../../../components/cards/resume/tools/ToolsCard";
import {
  AlertCircleFilledIconSvg,
  CheckIconSvg,
  LeftIconSvg,
  RightIconSvg,
  RocketIconSvg,
  StarFillIconSvg,
} from "../../../../components/icon";
import LayoutDashboard from "../../../../components/layout-dashboard-management";
import st from "../../../../components/layout-dashboard-management.module.css";
import { permissionWarningNotification } from "../../../../lib/helper";
import httpcookie from "cookie";

const CVDetail = ({ initProps, dataProfile, sidemenu }) => {
  /**
   * Dependencies
   */

  if (typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";
  }

  const { hasPermission, isPending: isAccessControlPending } =
    useAccessControl();

  if (isAccessControlPending) {
    return null;
  }

  const isAllowedToGetRecruitments = hasPermission(RECRUITMENTS_AI_PENDING_GET);
  const isAllowedToApproveRecruitment = hasPermission(RECRUITMENT_APPROVE);
  //INIT
  const rt = useRouter();

  // Breadcrumb url
  const pathArr = rt.asPath.split("/").slice(1);

  // Breadcrumb title
  const pathTitleArr = [...pathArr];
  // use when this page comes from Recruitment Detail
  // url path: `/admin/recruitment/:recruitmentId/:resumeId` (config in next.config.js)
  if (pathTitleArr.length === 4) {
    pathTitleArr.splice(1, 1);
    pathTitleArr.splice(1, 1, "Candidates", "CV");
  }

  pathTitleArr[pathTitleArr.length - 1] = "Detail CV";
  const [modalValidate, setModalValidate] = useState(false);
  const [loadingValidate, setLoadingValidate] = useState(false);
  const [dataChoose, setDataChoose] = useState({
    id: null,
    name: null,
    cv_path: null,
    skill_set: null,
  });
  const [resumeId, setResumeId] = useState(null);
  const [dataSkillSet, setDataSkillSet] = useState([]);
  const [personalInfo, setDataPersonalInfo] = useState({
    id: null,
    name: null,
    email: null,
    location: null,
    phone: null,
    linkedin: null,
    summary: null,
  });
  const [toolData, setToolData] = useState([]);
  const [experienceData, setExperienceData] = useState([]);
  const [educationData, setEducationData] = useState([]);
  const [projectsData, setProjectData] = useState([]);
  const [languageData, setLanguageData] = useState([]);
  const [evaluationData, setEvaluationData] = useState({
    id: null,
    grammar_and_spelling: null,
    content_validity: null,
    skill_alignment: null,
    mismatched_skills: null,
    questionable_claims: null,
    improvement_points: null,
  });
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [formEdit, setFormEdit] = useState({
    personal: false,
    experience: false,
    education: false,
    skill: false,
    languages: false,
    tools: false,
    evaluation: false,
    projects: false,
  });
  const [formAdd, setFormAdd] = useState({
    projects: false,
    experience: false,
    education: false,
    languages: false,
    tools: false,
  });
  const [refresh, setRefresh] = useState(-1);
  // table data
  const [loadingRecruitments, setLoadingRecruitments] = useState(true);
  const [dataRecruitments, setDataRecruitments] = useState([]);
  const [dataRawRecruitments, setDataRawRecruitments] = useState({
    current_page: "",
    data: [],
    first_page_url: "",
    from: null,
    last_page: null,
    last_page_url: "",
    next_page_url: "",
    path: "",
    per_page: null,
    prev_page_url: null,
    to: null,
    total: null,
  });

  const [queryParams, setQueryParams] = useQueryParams({
    page: withDefault(NumberParam, 1),
    rows: withDefault(NumberParam, 5),
    sort_by: withDefault(StringParam, /** @type {"name"|"count"} */ undefined),
    sort_type: withDefault(StringParam, /** @type {"asc"|"desc"} */ undefined),
  });

  useEffect(() => {
    if (!isAllowedToGetRecruitments) {
      permissionWarningNotification("Mendapatkan", "Daftar Recruitment");
      setLoadingRecruitments(false);
      return;
    }

    const fetchData = async () => {
      getData();
    };

    const timer = setTimeout(() => fetchData(), 500);
    return () => clearTimeout(timer);
  }, [
    isAllowedToGetRecruitments,
    refresh,
    queryParams.page,
    queryParams.rows,
    queryParams.sort_by,
    queryParams.sort_type,
  ]);
  const getData = () => {
    const payload = QueryString.stringify(queryParams, {
      addQueryPrefix: true,
    });

    setLoadingRecruitments(true);
    fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/getPendingRecruitmentsAI${payload}`,
      {
        method: `GET`,
        headers: {
          Authorization: JSON.parse(initProps),
        },
      }
    )
      .then((res) => res.json())
      .then((res2) => {
        if (res2.success) {
          setDataRawRecruitments(res2.data);
          setDataRecruitments(res2.data.data);
          if (res2.data.data.length > 0) {
            let doc = res2.data.data[0];
            onChooseData(doc);
          }
        } else {
          notification.error({
            message: `${res2.message}`,
            duration: 3,
          });
        }
        setLoadingRecruitments(false);
      })
      .catch((err) => {
        notification.error({
          message: `${err.response}`,
          duration: 3,
        });
        setLoadingRecruitments(false);
      });
  };

  const onChooseData = (doc) => {
    let skillset = null;
    let path = null;
    if (doc.lampiran.length > 0) {
      path = doc.lampiran[0].isi_lampiran;
    }
    if (doc.resume) {
      setResumeId(doc.resume.id);
      skillset = doc.resume?.skills;
      setDataPersonalInfo({
        ...personalInfo,
        id: doc.resume?.id,
        name: doc.resume?.name,
        email: doc.resume?.email,
        phone: doc.resume?.telp,
        location: doc.resume?.location,
        linkedin: doc.resume?.linkedin,
        summary: doc.resume?.summary,
      });
      if (skillset) {
        setDataSkillSet(skillset);
      } else {
        setDataSkillSet([]);
      }
      if (doc.resume.educations) {
        setEducationData(doc.resume.educations);
      } else {
        setEducationData([]);
      }
      if (doc.resume.projects) {
        setProjectData(doc.resume.projects);
      } else {
        setProjectData([]);
      }
      if (doc.resume.tools) {
        setToolData(doc.resume.tools);
      } else {
        setToolData([]);
      }
      if (doc.resume.experiences) {
        setExperienceData(doc.resume.experiences);
      } else {
        setExperienceData([]);
      }
      if (doc.resume.languages) {
        setLanguageData(doc.resume.languages);
      } else {
        setLanguageData([]);
      }
      if (doc.resume.evaluation) {
        let evaluation = doc.resume.evaluation;
        setEvaluationData({
          ...evaluationData,
          id: doc.resume.id,
          grammar_and_spelling: evaluation.grammar_and_spelling,
          content_validity: evaluation.content_validity,
          skill_alignment: evaluation.skill_alignment,
          mismatched_skills: evaluation.mismatched_skills,
          questionable_claims: evaluation.questionable_claims,
          improvement_points: evaluation.improvement_points,
        });
      } else {
        setEvaluationData({
          ...evaluationData,
          id: doc.resume.id,
          grammar_and_spelling: null,
          content_validity: null,
          skill_alignment: null,
          flags: null,
          improvement_points: null,
        });
      }
    } else {
      setResumeId(null);
      setDataPersonalInfo({
        ...personalInfo,
        id: null,
        name: null,
        email: null,
        phone: null,
        location: null,
        linkedin: null,
        summary: null,
      });
      setDataSkillSet([]);
      setEducationData([]);
      setToolData([]);
      setExperienceData([]);
    }
    setDataChoose({
      id: doc.id,
      name: doc.name,
      cv_path: path,
      skill_set: skillset,
    });
    setFormEdit({
      ...formEdit,
      personal: false,
      experience: false,
      education: false,
      skill: false,
      languages: false,
      tools: false,
      evaluation: false,
    });
    changeStatusAdd();
  };

  const changeStatusAdd = () => {
    if (formAdd.education) {
      setFormAdd({
        ...formAdd,
        education: false,
      });
    }
    if (formAdd.experience) {
      setFormAdd({
        ...formAdd,
        experience: false,
      });
    }
    if (formAdd.tools) {
      setFormAdd({
        ...formAdd,
        tools: false,
      });
    }
    if (formAdd.languages) {
      setFormAdd({
        ...formAdd,
        languages: false,
      });
    }
  };
  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  const onLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  // Navigasi ke halaman berikutnya
  const goToNextPage = () => {
    if (pageNumber < numPages) {
      setPageNumber(pageNumber + 1);
    }
  };

  // Navigasi ke halaman sebelumnya
  const goToPrevPage = () => {
    if (pageNumber > 1) {
      setPageNumber(pageNumber - 1);
    }
  };

  const handleValidate = () => {
    const payload = {
      id: Number(dataChoose?.id),
      approve: 1,
    };
    setLoadingValidate(true);
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/approveRecruitment`, {
      method: "PUT",
      headers: {
        Authorization: JSON.parse(initProps),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((response) => response.json())
      .then((response2) => {
        if (response2.success) {
          notification.success({
            message: `Berhasil approve data ${dataChoose?.name}.`,
            duration: 3,
          });
          setLoadingValidate(false);
          setModalValidate(false);
          getData();
        } else {
          notification.error({
            message: `Gagal approve data ${dataChoose?.name} ${response2.message}`,
            duration: 3,
          });
          setLoadingValidate(false);
        }
        // setLoadingDelete(false);
      })
      .catch((err) => {
        notification.error({
          message: `Gagal Approve Data ${err}`,
          duration: 3,
        });
        setLoadingValidate(false);
        // setLoadingDelete(false);
      });
  };

  return (
    <LayoutDashboard
      dataProfile={dataProfile}
      tok={initProps}
      st={st}
      pathArr={pathArr}
      pathTitleArr={pathTitleArr}
      backgroundColor={"#FFFFFF"}
    >
      <div className="grid grid-cols-1">
        <div className={"flex justify-between"}>
          <p className={"text-[#4D4D4D] text-lg leading-6 font-bold"}>
            Need to Review ({dataRawRecruitments.total ?? "0"})
          </p>
          {dataRawRecruitments.total > 0 && dataRecruitments.length > 0 && (
            <div className={"p-1.5 flex gap-1.5 "}>
              {dataRawRecruitments?.from == 1 ? (
                <LeftIconSvg size={16} color={"#E6E6E6"} />
              ) : (
                <div
                  className={"hover:cursor-pointer"}
                  onClick={() =>
                    setQueryParams({
                      ...queryParams,
                      page: dataRawRecruitments?.current_page - 1,
                    })
                  }
                >
                  <LeftIconSvg size={16} color={"#35763B"} />
                </div>
              )}
              <p className={"text-[#808080] text-xs leading-5 font-medium"}>
                {dataRawRecruitments?.from} of {dataRawRecruitments?.to}
              </p>
              {dataRawRecruitments?.current_page ==
              dataRawRecruitments?.last_page ? (
                <RightIconSvg size={16} color={"#E6E6E6"} />
              ) : (
                <div
                  className={"hover:cursor-pointer"}
                  onClick={() =>
                    setQueryParams({
                      ...queryParams,
                      page: dataRawRecruitments?.current_page + 1,
                    })
                  }
                >
                  <RightIconSvg size={16} color={"#35763B"} />
                </div>
              )}
            </div>
          )}
          {dataRawRecruitments.total > 0 && dataRecruitments.length == 0 && (
            <div className={"p-1.5 flex gap-1.5 "}>
              <div
                className={"hover:cursor-pointer"}
                onClick={() =>
                  setQueryParams({
                    ...queryParams,
                    page: dataRawRecruitments?.current_page - 1,
                  })
                }
              >
                <LeftIconSvg size={16} color={"#35763B"} />
              </div>
              <RightIconSvg size={16} color={"#E6E6E6"} />
            </div>
          )}
        </div>
        <div className={"mt-5 flex gap-[10px]"}>
          {dataRecruitments?.map((doc, idx) => (
            <NeedToReviewCard
              onChooseData={onChooseData}
              doc={doc}
              dataChoose={dataChoose}
            />
          ))}
        </div>
        <div className={"mt-5 flex justify-between mb-2"}>
          <p className={"text-[#4D4D4D] text-lg leading-6 font-bold"}>
            {dataChoose?.name}
          </p>
          {isAllowedToApproveRecruitment &&
            dataRawRecruitments.total > 0 &&
            dataRecruitments.length > 0 && (
              <div
                onClick={() => setModalValidate(true)}
                className={
                  "hover:cursor-pointer btn btn-sm text-white font-semibold px-6 border bg-primary100 hover:bg-primary75 border-primary100 hover:border-primary75 focus:bg-primary100 focus:border-primary100 flex-nowrap w-full md:w-fit"
                }
              >
                Validate
              </div>
            )}
        </div>
        {dataRawRecruitments.total > 0 && dataRecruitments.length > 0 && (
          <div className={"mt-2 flex gap-4"}>
            <div
              className={`border border-[#E6E6E6] rounded-[10px] bg-white ${
                dataChoose?.cv_path ? "w-3/5" : "w-3/5"
              } p-[2px] h-max`}
            >
              {dataChoose?.cv_path && (
                <Document
                  file={{
                    url: dataChoose?.cv_path,
                  }}
                  onLoadError={(error) => console.log("Inside Error", error)}
                  onLoadSuccess={onLoadSuccess}
                >
                  <Page
                    pageNumber={pageNumber}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                  />
                </Document>
              )}
              {dataChoose?.cv_path && (
                <div className={"flex justify-center gap-2"}>
                  <Button onClick={goToPrevPage} disabled={pageNumber === 1}>
                    Previous
                  </Button>
                  <Button
                    onClick={goToNextPage}
                    disabled={pageNumber === numPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
            <div className={"flex flex-col w-2/5"}>
              <PersonalInfoCard
                dataPersonalInfo={personalInfo}
                setDataPersonalInfo={setDataPersonalInfo}
                initProps={initProps}
                idResume={dataChoose?.id}
                formEdit={formEdit}
                setFormEdit={setFormEdit}
                statusEdit={formEdit.personal}
                data={personalInfo}
              />
              <ExperienceInfoCard
                data={experienceData}
                formAdd={formAdd}
                setFormAdd={setFormAdd}
                setExperienceData={setExperienceData}
                initProps={initProps}
                resumeId={resumeId}
              />
              <EducationInfoCard
                data={educationData}
                initProps={initProps}
                setEducationData={setEducationData}
                resumeId={resumeId}
                formAdd={formAdd}
                setFormAdd={setFormAdd}
              />
              <ProjectInfoCard
                data={projectsData}
                initProps={initProps}
                setEducationData={setProjectData}
                resumeId={resumeId}
                formAdd={formAdd}
                setFormAdd={setFormAdd}
              />
              <SkillCard
                skillSet={dataSkillSet}
                resumeId={resumeId}
                initProps={initProps}
                formEdit={formEdit}
                statusEdit={formEdit.skill}
                setFormEdit={setFormEdit}
                setData={setDataSkillSet}
              />
              <ToolsCard
                initProps={initProps}
                data={toolData}
                formEdit={formEdit}
                setFormEdit={setFormEdit}
                statusEdit={formEdit.tools}
                resumeId={resumeId}
                formAdd={formAdd}
                setFormAdd={setFormAdd}
                setToolData={setToolData}
              />

              <LanguageCard
                initProps={initProps}
                formEdit={formEdit}
                statusEdit={formEdit.languages}
                setFormEdit={setFormEdit}
                data={languageData}
                setLanguageData={setLanguageData}
                resumeId={resumeId}
                formAdd={formAdd}
                setFormAdd={setFormAdd}
              />

              <EvaluationCard
                formEdit={formEdit}
                setFormEdit={setFormEdit}
                statusEdit={formEdit.evaluation}
                data={evaluationData}
                setEvaluationData={setEvaluationData}
                initProps={initProps}
              />
            </div>
            <Modal
              title={
                <div className="text-danger flex items-center gap-3">
                  <AlertCircleFilledIconSvg size={24} />
                  <p> Validate Candidate</p>
                </div>
              }
              visible={modalValidate}
              onCancel={() => setModalValidate(false)}
              className="mig-body--medium"
              footer={
                <div className="flex gap-4 items-center justify-end">
                  <ButtonSys
                    type={"default"}
                    color={"mono50"}
                    onClick={() => setModalValidate(false)}
                  >
                    Cancel
                  </ButtonSys>
                  <div className="col-span-2 hover:opacity-75">
                    <ButtonSys
                      type={"primary"}
                      color={"danger"}
                      onClick={() => handleValidate()}
                      loading={loadingValidate}
                      // disabled={disabled}
                    >
                      <div className="flex items-center gap-2">
                        <CheckIconSvg size={16} />
                        <p> Yes, Validate</p>
                      </div>
                    </ButtonSys>
                  </div>
                </div>
              }
            >
              <p>
                Are you sure you want to validate{" "}
                <span className={"font-bold"}>{dataChoose?.name}</span> ?
              </p>
            </Modal>
          </div>
        )}
      </div>
    </LayoutDashboard>
  );
};

export async function getServerSideProps({ req, res, params }) {
  //   const cvdetailId = params.cvdetailId;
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

  return {
    props: {
      initProps,
      dataProfile,
      sidemenu: "111",
    },
  };
}

export default CVDetail;
