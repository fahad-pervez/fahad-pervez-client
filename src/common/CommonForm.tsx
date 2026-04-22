/* eslint-disable @typescript-eslint/no-explicit-any */
import { Controller, DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useImperativeHandle, useCallback } from "react";
import { CommonFormRef, Props } from "@/types/CommonForm";
import { Editor, EditorTextChangeEvent } from "primereact/editor";

function CommonFormComponent<T extends Record<string, unknown>>(
  { fields, schema, onSubmit }: Props<T>,
  ref: React.Ref<CommonFormRef>
) {
  const defaultValues = fields.reduce<Record<string, any>>((acc, field) => {
    acc[field.name] = field.defaultValue ?? undefined;
    return acc;
  }, {}) as DefaultValues<T>;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const renderHeader = () => (
    <span className="ql-formats">
      <button className="ql-bold" aria-label="Bold" />
      <button className="ql-italic" aria-label="Italic" />
      <button className="ql-underline" aria-label="Underline" />
    </span>
  );

  const header = renderHeader();

  const handleFormSubmit = useCallback(
    (data: T) => {
      onSubmit(data);
    },
    [onSubmit]
  );

  useImperativeHandle(ref, () => ({
    submit: async () => {
      return new Promise<void>((resolve, reject) => {
        handleSubmit(
          (data) => {
            try {
              handleFormSubmit(data);
              resolve();
            } catch (error) {
              reject(error);
            }
          },
          (formErrors) => {
            console.error("Form validation errors:", formErrors);
            const firstError = Object.values(formErrors)[0];
            reject(new Error((firstError as any)?.message || "Form validation failed"));
          }
        )();
      });
    },
  }));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {fields.map((field) => (
        <div key={field.name}>
          <label className="block text-sm font-medium mb-2 text-light-gray">
            {field.label}
          </label>

          {field.type === "select" ? (
            <select
              {...register(field.name as any)}
              defaultValue={field.defaultValue}
              className="cursor-pointer border border-border px-3 py-2 rounded w-full"
            >
              <option value="">{field.placeholder}</option>
              {field.options?.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : field.type === "badge" ? (
            <div className="flex flex-wrap items-center gap-4 h-14">
              {field.options?.map((opt) => (
                <label key={opt} className="cursor-pointer">
                  <input
                    type="radio"
                    value={opt}
                    {...register(field.name as any)}
                    className="hidden peer"
                  />
                  <span className="cursor-pointer px-6 py-4 bg-primary-background rounded-full text-sm font-medium text-light-gray peer-checked:bg-black peer-checked:text-light-background hover:bg-black hover:text-light-background transition">
                    {opt}
                  </span>
                </label>
              ))}
            </div>
          ) : field.type === "richText" ? (
            <Controller
              name={field.name as any}
              control={control}
              defaultValue={field.defaultValue as any}
              render={({ field: controllerField }) => (
                <Editor
                  value={controllerField.value as string}
                  onTextChange={(e: EditorTextChangeEvent) =>
                    controllerField.onChange(e.htmlValue)
                  }
                  headerTemplate={header}
                  style={{ height: "320px" }}
                />
              )}
            />
          ) : field.type === "textarea" ? (
            <textarea
              {...register(field.name as any)}
              defaultValue={field.defaultValue}
              placeholder={field.placeholder}
              rows={(field as any).rows || 4}
              className="cursor-pointer border border-border px-3 py-2 rounded w-full resize-y min-h-[100px]"
            />
          ) : (
            <input
              type={field.type}
              {...register(field.name as any)}
              defaultValue={field.defaultValue}
              placeholder={field.placeholder}
              className="cursor-pointer border border-border px-3 py-2 rounded w-full"
            />
          )}

          {errors[field.name] && (
            <p className="text-red-500 text-sm">
              {(errors[field.name]?.message as string) || ""}
            </p>
          )}
        </div>
      ))}
    </form>
  );
}

/* ✅ Correct forwardRef generic typing */
const CommonForm = forwardRef(CommonFormComponent);

CommonForm.displayName = "CommonForm";

export default CommonForm as <
  T extends Record<string, unknown>
>(
  props: Props<T> & { ref?: React.Ref<CommonFormRef> }
) => React.ReactElement;

