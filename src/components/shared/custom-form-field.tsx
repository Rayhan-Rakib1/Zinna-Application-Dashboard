"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { Eye, EyeOff } from "lucide-react";

export const FormFieldType = {
  INPUT: "input",
  TEXTAREA: "textarea",
  SELECT: "select",
  CHECKBOX: "checkbox",
  PASSWORD: "password",
} as const;

export type FormFieldTypeKey = keyof typeof FormFieldType;
export type FormFieldTypeValue = (typeof FormFieldType)[FormFieldTypeKey];

export interface CustomFormFieldProps {
  name: string;
  label?: string;
  fieldType: FormFieldTypeValue;
  value?: string | boolean;
  onChange?: (value: string | boolean) => void;
  placeholder?: string;
  className?: string;
  labelClassName?: string;
  description?: string;
  descriptionClassName?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  type?: string; // For input type (email, number, etc.)
  min?: string;
  max?: string;
  step?: string;
  options?: Array<{ label: string; value: string }>;
  children?: React.ReactNode;
}

const RenderField = (props: Omit<CustomFormFieldProps, "label">) => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    fieldType,
    value = "",
    onChange,
    placeholder,
    className,
    disabled,
    type = "text",
    min,
    max,
    step,
    options = [],
    children,
  } = props;

  switch (fieldType) {
    case FormFieldType.INPUT:
      return (
        <Input
          placeholder={placeholder}
          disabled={disabled}
          type={type}
          min={min}
          max={max}
          step={step}
          value={value as string}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn("rounded-lg", className)}
          aria-invalid={!!props.error}
        />
      );

    case FormFieldType.PASSWORD:
      return (
        <div
          className={cn(
            "flex border border-input items-center rounded-lg focus-within:border-ring",
            className
          )}
        >
          <Input
            type={showPassword ? "text" : "password"}
            placeholder={placeholder}
            disabled={disabled}
            value={value as string}
            onChange={(e) => onChange?.(e.target.value)}
            className="flex-1 border-0 focus:outline-none focus-visible:ring-0"
            aria-invalid={!!props.error}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="px-2 text-muted-foreground hover:text-foreground"
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      );

    case FormFieldType.TEXTAREA:
      return (
        <Textarea
          placeholder={placeholder}
          disabled={disabled}
          value={value as string}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn("min-h-[120px]", className)}
          aria-invalid={!!props.error}
        />
      );

    case FormFieldType.SELECT:
      return (
        <Select
          value={value as string}
          onValueChange={(val) => {
            if (val !== null) onChange?.(val);
          }}
          disabled={disabled}
        >
          <SelectTrigger className={cn(className)} aria-invalid={!!props.error}>
            <SelectValue placeholder={placeholder || "Select an option"} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
            {children}
          </SelectContent>
        </Select>
      );

    case FormFieldType.CHECKBOX:
      return (
        <div className={cn("flex items-center space-x-2", className)}>
          <Checkbox
            checked={value as boolean}
            onCheckedChange={(val: boolean) => onChange?.(val)}
            disabled={disabled}
            id={props.name}
          />
          <label
            htmlFor={props.name}
            className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            {placeholder}
          </label>
        </div>
      );

    default:
      return null;
  }
};

const CustomFormField = ({
  name,
  label,
  fieldType,
  value,
  onChange,
  placeholder,
  className,
  labelClassName,
  description,
  descriptionClassName,
  disabled,
  required,
  error,
  type,
  options,
  children,
}: CustomFormFieldProps) => {
  return (
    <Field>
      {label && (
        <FieldLabel className={cn("text-sm", labelClassName)} htmlFor={name}>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </FieldLabel>
      )}
      <RenderField
        name={name}
        fieldType={fieldType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
        disabled={disabled}
        error={error}
        type={type}
        options={options}
      >
        {children}
      </RenderField>
      {description && (
        <FieldDescription className={cn(descriptionClassName)}>
          {description}
        </FieldDescription>
      )}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
};

export default CustomFormField;
