import {
  DatePicker,
  Input,
  InputNumber,
  Radio,
  Select,
  TimePicker,
  TreeSelect,
} from "antd";
import React from "react";

import { Label } from "./typography";

const InputRequired = ({ label, name, defaultValue, onChangeInput, value }) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex mb-1">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: #BF4A40;
                        }
                    `}
        </style>
      </div>
      <Input
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeInput}
      />
    </div>
  );
};

const TextAreaRequired = ({
  label,
  name,
  defaultValue,
  onChangeInput,
  value,
}) => {
  return (
    <div className="flex flex-col">
      <div className="flex mb-1">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: #BF4A40;
                        }
                    `}
        </style>
      </div>
      <Input.TextArea
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeInput}
      ></Input.TextArea>
    </div>
  );
};

const TextAreaNotRequired = ({
  rows,
  label,
  name,
  defaultValue,
  onChangeInput,
  value,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex mb-1">
        <p>{label}</p>
      </div>
      <Input.TextArea
        rows={rows}
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeInput}
      ></Input.TextArea>
    </div>
  );
};

const InputNotRequired = ({
  label,
  name,
  defaultValue,
  onChangeInput,
  value,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex mb-1">
        <p>{label}</p>
      </div>
      <Input
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeInput}
      ></Input>
    </div>
  );
};

const TreeSelectRequired = ({
  label,
  name,
  defaultValue,
  onChangeTreeselect,
  value,
  treeData,
  allowClear,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: red;
                        }
                    `}
        </style>
      </div>
      <TreeSelect
        allowClear={allowClear}
        name={name}
        treeDefaultExpandedKeys={[1]}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeTreeselect}
        treeData={treeData}
        showSearch
        treeNodeFilterProp="title"
        filterTreeNode={(search, item) => {
          /** `showSearch`, `filterTreeNode`, and `treeNodeFilterProp` */
          /** @see https://stackoverflow.com/questions/58499570/search-ant-design-tree-select-by-title */
          return item.title.toLowerCase().indexOf(search.toLowerCase()) >= 0;
        }}
      ></TreeSelect>
    </div>
  );
};

const SelectRequired = ({
  label,
  name,
  defaultValue,
  onChangeSelect,
  value,
  children,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex mb-1">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: red;
                        }
                    `}
        </style>
      </div>
      <Select
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeSelect}
      >
        {children}
      </Select>
    </div>
  );
};

const SelectNotRequired = ({
  label,
  name,
  defaultValue,
  onChangeSelect,
  value,
  children,
  mb,
  px,
}) => {
  return (
    <div className={`flex flex-col mb-${mb} px-${px}`}>
      <div className="flex">
        <p>{label}</p>
      </div>
      <Select
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeSelect}
      >
        {children}
      </Select>
    </div>
  );
};

const DateRequired = ({
  label,
  name,
  defaultValue,
  onChangeDate,
  value,
  children,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: red;
                        }
                    `}
        </style>
      </div>
      <DatePicker
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeDate}
      >
        {children}
      </DatePicker>
    </div>
  );
};
const DateNotRequired = ({
  label,
  name,
  defaultValue,
  onChangeDate,
  value,
  children,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex">
        <p>{label}</p>
      </div>
      <DatePicker
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeDate}
      >
        {children}
      </DatePicker>
    </div>
  );
};

const TimeNotRequired = ({
  label,
  name,
  defaultValue,
  onChangeTime,
  value,
  children,
  format,
}) => {
  return (
    <div className="flex flex-col mb-5 px-3">
      <div className="flex">
        <p>{label}</p>
      </div>
      <TimePicker
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChangeTime}
        format={format}
      >
        {children}
      </TimePicker>
    </div>
  );
};

const RadioRequired = ({
  label,
  name,
  onChangeRadio,
  options,
  value,
  defaultValue,
}) => {
  return (
    <div className="flex flex-col mb-3 px-3">
      <div className="flex">
        <p>{label}</p>
        <span className="namaField"></span>
        <style jsx>
          {`
                        .namaField::before{
                            content: '*';
                            color: red;
                        }
                    `}
        </style>
      </div>
      <Radio.Group
        name={name}
        onChange={onChangeRadio}
        defaultValue={defaultValue}
      >
        <div className="flex flex-col">
          {options.map((doc, idx) => {
            return (
              <Radio key={doc.value} value={doc.value}>
                {doc.title}
              </Radio>
            );
          })}
        </div>
      </Radio.Group>
    </div>
  );
};

const RadioNotRequired = ({
  label,
  name,
  onChangeRadio,
  options,
  value,
  defaultValue,
}) => {
  return (
    <div className="flex flex-col mb-3 px-3">
      <div className="flex">
        <p>{label}</p>
      </div>
      <Radio.Group
        name={name}
        onChange={onChangeRadio}
        defaultValue={defaultValue}
      >
        <div className="flex flex-col">
          {options.map((doc, idx) => {
            return <Radio value={doc.value}>{doc.title}</Radio>;
          })}
        </div>
      </Radio.Group>
    </div>
  );
};

const InputProduk = ({
  rows,
  label,
  name,
  defaultValue,
  onChangeInput,
  value,
}) => {
  return <Input className={"h-[52px]"} />;
};

const InputCurrency = ({
  placeholder,
  value,
  onChange,
  onKeyPress,
  disabled,
}) => {
  return (
    <InputNumber
      placeholder={placeholder}
      min={0}
      value={value}
      formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
      parser={(value) => value.replace(/Rp\s?|(\.*)/g, "")}
      onChange={onChange}
      onKeyPress={onKeyPress}
      disabled={disabled}
      className="w-full"
    />
  );
};

export {
  InputRequired,
  InputNotRequired,
  RadioRequired,
  RadioNotRequired,
  SelectRequired,
  SelectNotRequired,
  TreeSelectRequired,
  DateRequired,
  DateNotRequired,
  TimeNotRequired,
  TextAreaRequired,
  TextAreaNotRequired,
  InputProduk,
  InputCurrency,
};
