import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { ReactNode, useCallback, useRef } from "react";

import { notificationError } from "../lib/helper";
import clsx from "clsx";

const ButtonSys = ({
  onClick,
  size,
  square,
  type = "default",
  children,
  color,
  submit,
  form,
  onChangeGambar,
  disabled,
  loading = false,
  fullWidth,
  inputAccept, // only accept certain files type (`accept` <input>'s attribute)
  inputFileMaxSize = 5, // in MiB
}: {
  onClick?: () => void;
  size?: "large";
  square?: boolean;
  type?:
    | "primary"
    | "default"
    | "ghost"
    | "dashed"
    | "primaryInput"
    | "defaultInput";
  children?: ReactNode | string;
  color?:
    | "danger"
    | "notice"
    | "warning"
    | "white"
    | "mono30"
    | "mono50"
    | "mono100"
    | "secondary100"
    | string;
  submit?: boolean;
  form?: string;
  onChangeGambar?: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  inputAccept?: string;
  inputFileMaxSize?: number;
}) => {
  // Reference to <input> element
  // we need to reset its value on each `onClick` event is fired up.
  const inputRef = useRef(null);

  /**
   * Callback untuk membungkus `onChangeGambar` dengan tambahan logic,
   *  misal filter file size.
   */
  const onInputChange = useCallback(
    (e) => {
      if (onChangeGambar === undefined) {
        return undefined;
      }

      const file = e.target.files[0];

      const fileSizeInMb = Number.parseFloat(
        (file?.size / 1024 / 1024).toFixed(2)
      );

      if (fileSizeInMb > inputFileMaxSize) {
        notificationError({
          message: `Ukuran File ${fileSizeInMb} MiB melebih batas persyaratan maksimum sebesar ${inputFileMaxSize} MiB`,
        });

        return;
      }

      onChangeGambar?.call(null, e);
    },
    [onChangeGambar]
  );

  const commonButtonClassName = clsx(
    {
      "btn-sm": size !== "large",
      "btn-square ": square,
      "w-full": fullWidth,
      "bg-disabled text-white border-disabled": disabled,
    },
    "btn font-medium border"
  );

  const buttonSolidColorsClassName = clsx({
    "bg-state1 hover:opacity-75 text-white border-state1 hover:border-state1":
      color === "danger" && !disabled,
    "bg-white hover:bg-gray-100 border-white hover:border-gray-100":
      color === "white" && !disabled,
    "bg-mono100 text-neutrals100 border-mono100 hover:opacity-75":
      color === "mono100" && !disabled,
    "bg-mono50 text-white border-mono50 hover:opacity-75":
      color === "mono50" && !disabled,
    "bg-secondary100 text-white border-secondary100 hover:opacity-75":
      color === "secondary100" && !disabled,
    "bg-primary100 hover:bg-primary75 text-white border-primary100 hover:border-primary75":
      !color && !disabled,
  });

  const buttonOutlineColorsClassName = clsx(
    {
      "text-state1 bg-transparent hover:bg-state1 border-state1 ":
        color === "danger" && !disabled,
      "text-notice border-notice bg-notice bg-opacity-10 hover:bg-notice hover:opacity-75":
        color === "notice" && !disabled,
      "text-warning border-warning bg-warning bg-opacity-10 hover:bg-warning hover:opacity-75":
        color === "warning" && !disabled,
      "text-mono30 border-mono30 bg-transparent hover:bg-mono30 hover:opacity-75":
        color === "mono30" && !disabled,
      "text-mono50 border-mono50 hover:bg-mono50 bg-transparent hover:opacity-75":
        color === "mono50" && !disabled,
      "text-secondary100 border-secondary100 bg-transparent hover:bg-secondary100":
        color === "secondary100" && !disabled,
      "text-primary100 border-primary100 bg-transparent hover:bg-primary75 hover:border-primary75":
        !color && !disabled,
    },
    "hover:text-white"
  );

  const primaryButtonClassName = clsx(
    commonButtonClassName,
    buttonSolidColorsClassName
  );
  const defaultButtonClassName = clsx(
    commonButtonClassName,
    buttonOutlineColorsClassName
  );
  const ghostButtonClassName = clsx(
    commonButtonClassName,
    buttonOutlineColorsClassName,
    "border-none"
  );

  const dashedButtonClassName = clsx(
    {
      "border border-dashed border-primary100 hover:border-primary75":
        !disabled,
    },
    { "bg-gray-200": disabled },
    "py-3.5 flex justify-center",
    "items-center w-full rounded-md  bg-white"
  );

  const buttonType = submit ? "submit" : "button";

  let buttonElement = null;
  switch (type) {
case "primary":
  buttonElement = (
    <button
      disabled={disabled || loading}
      form={form}
      onClick={onClick}
      type={buttonType}
      className={primaryButtonClassName}
    >
      <>
        {loading && (
          <Spin
            indicator={
              <LoadingOutlined
                style={{
                  fontSize: 12,
                  fontWeight: "bold",
                  color: "white",
                  marginRight: 8,
                }}
                spin
              />
            }
          />
        )}
        {children}
      </>
    </button>
  );
  break;

    case "default":
      buttonElement = (
        <button
          disabled={disabled || loading}
          form={form}
          onClick={onClick}
          type={buttonType}
          className={defaultButtonClassName}
        >
          {loading ? (
            <Spin
              indicator={
                <LoadingOutlined
                  className={`text-${color}`}
                  style={{ fontSize: 12, fontWeight: "bold" }}
                  spin
                />
              }
            />
          ) : (
            children
          )}
        </button>
      );
      break;

    case "ghost":
      buttonElement = (
        <button
          disabled={disabled || loading}
          form={form}
          onClick={onClick}
          type={buttonType}
          className={ghostButtonClassName}
        >
          {loading ? (
            <Spin
              indicator={
                <LoadingOutlined
                  style={{ fontSize: 12, fontWeight: "bold", color: "white" }}
                  spin
                />
              }
            />
          ) : (
            children
          )}
        </button>
      );
      break;

    case "dashed":
      buttonElement = (
        <button
          form={form}
          onClick={onClick}
          type={buttonType}
          className={dashedButtonClassName}
        >
          {children}
        </button>
      );
      break;

    case "primaryInput":
      buttonElement = (
        <label
          onClick={() => {
            onClick?.call(null);

            // reset the input's value attribute so we can choose the exact same file multiple times.
            inputRef.current.value = null;
          }}
          className={primaryButtonClassName}
        >
          <input
            type="file"
            ref={inputRef}
            style={{ display: `none` }}
            name="urlgambarProduct"
            accept={inputAccept}
            onChange={onInputChange}
          />
          {children}
        </label>
      );
      break;

    case "defaultInput":
      buttonElement = (
        <label onClick={onClick} className={defaultButtonClassName}>
          <input
            type="file"
            ref={inputRef}
            style={{ display: `none` }}
            name="urlgambarProduct"
            accept={inputAccept}
            onChange={onInputChange}
          />
          {children}
        </label>
      );
      break;
  }

  return buttonElement;
};

export default ButtonSys;
