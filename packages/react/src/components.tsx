import React, {
  type ComponentPropsWithoutRef,
  type ElementType,
  type ForwardRefExoticComponent,
  type RefAttributes,
  forwardRef,
} from "react";

type SkoposIntent =
  | "brand"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | (string & {});

type SkoposVariant = "solid" | "outline" | "soft";

function cx(...values: Array<string | undefined | null | false>): string {
  return values.filter(Boolean).join(" ");
}

export type ButtonProps<T extends ElementType = "button"> = {
  as?: T;
  variant?: SkoposVariant;
  intent?: SkoposIntent;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

const ButtonBase = <T extends ElementType = "button">(
  {
    as,
    variant = "solid",
    intent = "brand",
    className = "",
    type,
    ...props
  }: ButtonProps<T>,
  ref: React.Ref<unknown>,
) => {
  const Component = (as || "button") as ElementType;

  const variantClass =
    variant === "solid"
      ? `btn-${intent}`
      : variant === "soft"
        ? cx(`bg-${intent}`, `text-on-${intent}`)
        : cx("bg-surface", `text-${intent}`, "border", `border-${intent}`);

  const resolvedType = Component === "button" ? type || "button" : type;

  return (
    <Component
      ref={ref}
      className={cx("btn", variantClass, className)}
      type={resolvedType}
      {...props}
    />
  );
};

export const Button = forwardRef(ButtonBase) as ForwardRefExoticComponent<
  ButtonProps & RefAttributes<unknown>
>;

export type FieldProps<T extends ElementType = "input"> = {
  as?: T;
  intent?: SkoposIntent;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

const FieldBase = <T extends ElementType = "input">(
  { as, intent = "info", className = "", ...props }: FieldProps<T>,
  ref: React.Ref<unknown>,
) => {
  const Component = (as || "input") as ElementType;
  return (
    <Component
      ref={ref}
      className={cx("field", `field-${intent}`, className)}
      {...props}
    />
  );
};

export const Field = forwardRef(FieldBase) as ForwardRefExoticComponent<
  FieldProps & RefAttributes<unknown>
>;

export type SurfaceProps<T extends ElementType = "section"> = {
  as?: T;
  elevation?: string;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

const SurfaceBase = <T extends ElementType = "section">(
  { as, elevation = "1", className = "", ...props }: SurfaceProps<T>,
  ref: React.Ref<unknown>,
) => {
  const Component = (as || "section") as ElementType;
  return (
    <Component
      ref={ref}
      className={cx(
        "surface",
        "bg-surface",
        "border-stroke-dim",
        `shadow-${elevation}`,
        className,
      )}
      {...props}
    />
  );
};

export const Surface = forwardRef(SurfaceBase) as ForwardRefExoticComponent<
  SurfaceProps & RefAttributes<unknown>
>;
