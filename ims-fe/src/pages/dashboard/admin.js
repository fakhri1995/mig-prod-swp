import InboxOutlined from "@ant-design/icons/InboxOutlined";
import TeamOutlined from "@ant-design/icons/TeamOutlined";
import UserOutlined from "@ant-design/icons/UserOutlined";
import Link from "next/link";
import { useRouter } from "next/router";

import {
  IconAgents,
  IconAssets,
  IconCareer,
  IconCatalog,
  IconClientsCompany,
  IconContract,
  IconDepreciation,
  IconFeatures,
  IconMIGCompany,
  IconMessages,
  IconModules,
  IconRequesters,
  IconRoles,
  IconVendors,
  Icongroups,
} from "../../components/icon-admin";
import Layout from "../../components/layout-dashboard-management";
import st from "../../components/layout-dashboard-management.module.css";
import httpcookie from "cookie";

function DashboardAdmin({ initProps, dataProfile, sidemenu }) {
  // jscookie.remove('token')
  const rt = useRouter();
  // const cook = jscookie.get('token')
  // console.log("cookie di admin dashboard: " + cook)
  const tok = initProps;
  const pathArr = rt.pathname.split("/").slice(1);
  console.log(__dirname);
  return (
    <Layout
      tok={tok}
      pathArr={pathArr}
      sidemenu={sidemenu}
      dataProfile={dataProfile}
      st={st}
    >
      <div className="w-full h-auto p-5 font-mont border-t border-opacity-30 border-gray-500 bg-white space-y-10">
        {/* {dataProfile.data.registered_feature.includes(108) && dataProfile.data.registered_feature.includes(119) && dataProfile.data.registered_feature.includes(134)? */}
        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">User Management</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Manage agents and end users of your service desk
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            {
              // dataProfile.data.registered_feature.includes(108) ?
              <Link
                href={{
                  pathname: "/admin/agents",
                }}
                legacyBehavior
              >
                <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                  <div className="flex">
                    <IconAgents />
                    <div className=" flex items-center">Agents</div>
                  </div>
                </div>
              </Link>
              // :
              // null
            }
            {
              // dataProfile.data.registered_feature.includes(119) ?
              <Link
                href={{
                  pathname: "/admin/requesters",
                }}
                legacyBehavior
              >
                <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                  <div className="flex">
                    <IconRequesters />
                    <div className=" flex items-center">Requesters</div>
                  </div>
                </div>
              </Link>
              // :
              // null
            }
            {
              // dataProfile.data.registered_feature.includes(134) ?
              <Link
                href={{
                  pathname: "/admin/groups",
                  query: {
                    originPath: "Admin",
                  },
                }}
                legacyBehavior
              >
                <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                  <div className="flex">
                    <Icongroups />
                    <div className=" flex items-center">Groups</div>
                  </div>
                </div>
              </Link>
              // :
              // null
            }
          </div>
        </div>
        {/* :
                        null
                } */}

        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">Features Management</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Manajemen untuk pengaturan akses fitur dari tiap role
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            {/* {dataProfile.data.registered_feature.includes(173) ? */}
            <Link
              href={{
                pathname: "/admin/roles",
                query: {
                  originPath: "Admin",
                },
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconRoles />
                  <div className=" flex items-center">Roles</div>
                </div>
              </div>
            </Link>
            {/* :
                         null
                        } */}
            {/* {dataProfile.data.registered_feature.includes(179) ? */}
            <Link
              href={"/admin/modules?module=&featuredisplay="}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconModules />
                  <div className=" flex items-center">Modules</div>
                </div>
              </div>
            </Link>
            {/* :
                         null
                     } */}
            <Link href={"/admin/features"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconFeatures />
                  <div className=" flex items-center">Features</div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* {dataProfile.data.registered_feature.includes(144) && dataProfile.data.registered_feature.includes(155) && dataProfile.data.registered_feature.includes(150) ? */}
        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">Company</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Configure the basic settings that are necessary for company
              information
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            {/* {dataProfile.data.registered_feature.includes(144) ? */}
            <Link
              href={{
                pathname: "/admin/myCompany/",
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconMIGCompany />
                  <div className=" flex items-center">My Company</div>
                </div>
              </div>
            </Link>
            {/* :
                                 null
                             } */}
            {/* {dataProfile.data.registered_feature.includes(155) ? */}
            <Link
              href={{
                pathname: "/admin/clients",
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconClientsCompany />
                  <div className=" flex items-center">Clients</div>
                </div>
              </div>
            </Link>
            {/* :
                                 null
                             } */}
          </div>
        </div>
        {/* :
                     null
                 } */}

        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">Assets</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Keep track of your assets, vendors and contracts, all in one place
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            <Link href={"/admin/assets"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconAssets />
                  <div className=" flex items-center">Asset Types</div>
                </div>
              </div>
            </Link>
            <Link href={"/admin/models"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconAssets />
                  <div className=" flex items-center">Models</div>
                </div>
              </div>
            </Link>
            <Link
              href={{
                pathname: "/admin/vendors",
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconVendors />
                  <div className=" flex items-center">Vendors</div>
                </div>
              </div>
            </Link>
            <Link
              href={{
                pathname: "/admin/manufacturers",
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconClientsCompany />
                  <div className=" flex items-center">Manufacturers</div>
                </div>
              </div>
            </Link>
            <Link
              href={{
                pathname: "/admin/relationships",
              }}
              legacyBehavior
            >
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconAssets />
                  <div className=" flex items-center">Relationship Type</div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* {dataProfile.data.registered_feature.includes(183) && dataProfile.data.registered_feature.includes(187) && dataProfile.data.registered_feature.includes(194) ? */}
        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">Service Management</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Keep track of your assets, vendors and contracts, all in one place
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            {/* {dataProfile.data.registered_feature.includes(183) && dataProfile.data.registered_feature.includes(187) ? */}
            <Link href={"/admin/service"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconCatalog />
                  <div className=" flex items-center">Service Catalog</div>
                </div>
              </div>
            </Link>
            {/* :
                                 null
                             } */}
            {/* {dataProfile.data.registered_feature.includes(194) ? */}
            <Link href={"/admin/contracts"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconContract />
                  <div className=" flex items-center">Contracts</div>
                </div>
              </div>
            </Link>
            {/* :
                                 null
                             } */}
          </div>
        </div>
        {/* :
                     null
                 } */}

        {/* {dataProfile.data.registered_feature.includes(169) ? */}
        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">Financial Management</h3>
            <h3 className="font-normal text-sm text-gray-700">
              Keep track of your financial
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            <Link href={"/admin/financial"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconDepreciation />
                  <div className=" flex items-center">Depreciation</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
        {/* :
                     null
                 } */}

        <div className="divide-y divide-gray-300 divide-opacity-50 border border-gray-300 p-5 rounded-md">
          <div className="border-b border-gray-300">
            <h3 className="font-semibold text-lg mb-0">
              MIG Content Management System
            </h3>
            <h3 className="font-normal text-sm text-gray-700">
              Supply data into MIG Website
            </h3>
          </div>
          <div className="grid md:grid-cols-5 sm:grid-cols-1">
            <Link href={"/admin/careers"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconCareer />
                  <div className=" flex items-center">Careers</div>
                </div>
              </div>
            </Link>
            <Link href={"/admin/messages"} legacyBehavior>
              <div className="border-2 border-transparent hover:border-blue-500 cursor-pointer rounded-md py-4 px-3 mt-5 mx-1">
                <div className="flex">
                  <IconMessages />
                  <div className=" flex items-center">Messages</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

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
      sidemenu: "4",
    },
  };
}

export default DashboardAdmin;
