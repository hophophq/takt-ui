import type { ReactNode } from "react";
import { Page, type PageProps } from "./Screens.js";
import { PageHeader, type PageHeaderProps } from "./Structure.js";
import { RecordHeader, type RecordHeaderProps } from "./RecordLayout.js";
import { Stack } from "./Stack.js";

export interface ListPageProps extends PageProps, PageHeaderProps {
  /** Saved queries or a switch between presentations of the same records. */
  views?: ReactNode;
  /** Collection controls, typically a DataToolbar with search, filters and sort. */
  toolbar?: ReactNode;
  /** Pagination for the current query, below the results. */
  pagination?: ReactNode;
  /** A list, table, board or replacement such as an EmptyState. */
  children: ReactNode;
}

export function ListPage({
  width = "default",
  className = "",
  as = "h1",
  size = "md",
  align = "start",
  views,
  toolbar,
  children,
  pagination,
  ...header
}: ListPageProps) {
  return (
    <Page width={width} className={("tk-list-page " + className).trim()}>
      <Stack gap="lg">
        <PageHeader {...header} as={as} size={size} align={align} />
        {views}
        {toolbar}
        {children}
        {pagination}
      </Stack>
    </Page>
  );
}

export interface DetailPageProps extends PageProps, RecordHeaderProps {
  /** Breadcrumbs or a local return action above the record header. */
  navigation?: ReactNode;
  /** Fields, tabs or a form for one record. */
  children: ReactNode;
  /** Related information that moves below the main fields in a narrow page. */
  aside?: ReactNode;
  /** Accessible name of the related information landmark. */
  asideLabel?: string;
  /** Full-width content after both columns, typically an ActionBar. */
  footer?: ReactNode;
}

export function DetailPage({
  width = "default",
  className = "",
  as = "h1",
  size = "md",
  navigation,
  children,
  aside,
  asideLabel = "Related information",
  footer,
  ...header
}: DetailPageProps) {
  return (
    <Page width={width} className={("tk-detail-page " + className).trim()}>
      <Stack gap="xl">
        {navigation}
        <RecordHeader {...header} as={as} size={size} />
        <div className="tk-detail-body">
          <div>{children}</div>
          {aside != null && typeof aside !== "boolean" && (
            <aside aria-label={asideLabel}>{aside}</aside>
          )}
        </div>
        {footer}
      </Stack>
    </Page>
  );
}
