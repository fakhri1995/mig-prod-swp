const DetailAgreement = ({ label, description }) => {
  return (
    <div className="grid grid-cols-[120px_1fr]">
      <p
        className={"w-[120px] font-inter font-medium text-xs/5 text-[#808080]"}
      >
        {label}
      </p>
      <div>{description}</div>
    </div>
  );
};

export default DetailAgreement;
