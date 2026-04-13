import Link from "next/link";
import React from "react";

const BrandLogo = ({ isUseText = true, isCenter = false }) => {
  return (
    <Link href="/dashboard/home" legacyBehavior>
      <div
        className={`logo flex items-center ${
          isCenter ? "justify-center" : "justify-start"
        } gap-2 hover:cursor-pointer`}
      >
        <img
          src="/image/Brand.png"
          alt="brand"
          className={`object-contain w-12 h-12 ${isUseText && "mr-0"}`}
        />
        {isUseText && (
          <h1 className="text-lg mb-0 text-center text-mono30">
            <span className="font-black mb-0">SaranaWisesa</span>
          </h1>
        )}
      </div>
    </Link>
  );
};

export default BrandLogo;
