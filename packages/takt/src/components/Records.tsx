import type { HTMLAttributes, ReactNode } from "react";
import { renderIcon, type IconSource } from "./Icon.js";

type Part = { children: ReactNode; className?: string };
export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article" | "li" | "form" | "aside";
  size?: "md" | "sm";
}
export function Card({
  as: Root = "div",
  size = "md",
  className = "",
  ...props
}: CardProps) {
  return (
    <Root {...props} className={"tk-card " + className} data-size={size} />
  );
}
export interface CardHeaderProps {
  title: ReactNode;
  icon?: IconSource;
  description?: ReactNode;
  actions?: ReactNode;
  as?: "h2" | "h3" | "h4";
  className?: string;
}
function Header({
  title,
  icon,
  description,
  actions,
  as: Heading = "h2",
  className = "",
}: CardHeaderProps) {
  return (
    <div className={"tk-card-head " + className}>
      {renderIcon(icon)}
      <div>
        <Heading>{title}</Heading>
        {description && <div className="tk-detail">{description}</div>}
      </div>
      {actions}
    </div>
  );
}
function Body({ children, className = "" }: Part) {
  return <div className={"tk-card-body " + className}>{children}</div>;
}
function Footer({ children, className = "" }: Part) {
  return <div className={"tk-card-foot " + className}>{children}</div>;
}
Card.Header = Header;
Card.Body = Body;
Card.Footer = Footer;

export interface ListProps extends Part {
  density?: "default" | "compact";
  "aria-label"?: string;
}
export function List({
  density = "default",
  className = "",
  ...props
}: ListProps) {
  return (
    <ul className={"tk-list " + className} data-density={density} {...props} />
  );
}
export interface ListItemProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconSource;
  leading?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  actionsVisible?: boolean;
  menu?: ReactNode;
  metaLast?: boolean;
  actionsReplaceMeta?: boolean;
  wrapTitle?: boolean;
  current?: boolean;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}
function Item({
  title,
  description,
  icon,
  leading,
  meta,
  actions,
  actionsVisible = false,
  menu,
  metaLast = false,
  actionsReplaceMeta = false,
  wrapTitle = false,
  current = false,
  href,
  external = false,
  onClick,
  className = "",
  children,
}: ListItemProps) {
  const link = {
    className: "tk-row-link",
    "aria-current": current || undefined,
    onClick,
  };
  const detail = meta != null && <div className="tk-row-meta">{meta}</div>;
  return (
    <li
      className={"tk-list-item " + className}
      data-current={current}
      data-actions={
        actionsVisible
          ? "always"
          : actionsReplaceMeta && actions
            ? "replace"
            : "hover"
      }
    >
      {leading ?? renderIcon(icon)}
      <div className="tk-row-copy">
        <div data-wrap={wrapTitle}>
          {href ? (
            <a
              {...link}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
            >
              {title}
            </a>
          ) : onClick ? (
            <button {...link} type="button">
              {title}
            </button>
          ) : (
            title
          )}
        </div>
        {description && <div className="tk-detail">{description}</div>}
        {children}
      </div>
      {!metaLast && detail}
      {actions && <div className="tk-row-actions">{actions}</div>}
      {metaLast && detail}
      {menu && <div className="tk-row-menu">{menu}</div>}
    </li>
  );
}
List.Item = Item;

export interface DescriptionListProps extends Part {
  layout?: "columns" | "rows";
}
export function DescriptionList({
  layout = "columns",
  className = "",
  children,
}: DescriptionListProps) {
  return (
    <dl className={"tk-facts " + className} data-layout={layout}>
      {children}
    </dl>
  );
}
export interface DescriptionItemProps {
  label: ReactNode;
  icon?: IconSource;
  hideIfEmpty?: boolean;
  className?: string;
  children?: ReactNode;
}
function Fact({
  label,
  icon,
  hideIfEmpty = false,
  className = "",
  children,
}: DescriptionItemProps) {
  const empty = children == null || children === "" || children === false;
  if (empty && hideIfEmpty) return null;
  return (
    <div className={className}>
      <dt>
        {renderIcon(icon, 15)}
        {label}
      </dt>
      <dd>{empty ? "—" : children}</dd>
    </div>
  );
}
DescriptionList.Item = Fact;

export {
  Header as CardHeader,
  Body as CardBody,
  Footer as CardFooter,
  Item as ListItem,
  Fact as DescriptionItem,
};
export type { Part as CardBodyProps, Part as CardFooterProps };
