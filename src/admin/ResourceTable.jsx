import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Button,
  Group,
  Loader,
  MultiSelect,
  NativeSelect,
  Pagination,
  ScrollArea,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";

const DEFAULT_PAGE_SIZE = 25;
const PAGE_SIZES = [10, 25, 50, 100];

function safePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function ResourceTable({
  resource,
  rows,
  columns,
  loading,
  getRowId,
  localeText: labels,
  total,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefix = resource.table;
  const params = useMemo(() => ({
    query: searchParams.get(`${prefix}.q`) || "",
    searchField: searchParams.get(`${prefix}.field`) || resource.searchFields[0] || "",
    filter: searchParams.get(`${prefix}.filter`) || "",
    page: safePositiveInteger(searchParams.get(`${prefix}.page`), 1),
    size: PAGE_SIZES.includes(safePositiveInteger(searchParams.get(`${prefix}.size`), DEFAULT_PAGE_SIZE)) ? safePositiveInteger(searchParams.get(`${prefix}.size`), DEFAULT_PAGE_SIZE) : DEFAULT_PAGE_SIZE,
    sort: searchParams.get(`${prefix}.sort`) || resource.defaultSort?.column || resource.primaryKey,
    direction: searchParams.get(`${prefix}.dir`) || (resource.defaultSort?.ascending === false ? "desc" : "asc"),
    visible: searchParams.get(`${prefix}.columns`)?.split(",").filter(Boolean) || null,
  }), [prefix, resource, searchParams]);

  function update(values, resetPage = false) {
    const next = new URLSearchParams(searchParams);
    Object.entries(values).forEach(([key, value]) => {
      const param = `${prefix}.${key}`;
      if (value == null || value === "") next.delete(param);
      else next.set(param, String(value));
    });
    if (resetPage) next.set(`${prefix}.page`, "1");
    setSearchParams(next, { replace: true });
  }

  const pageCount = Math.max(1, Math.ceil(total / params.size));
  const currentPage = Math.min(params.page, pageCount);
  const fields = columns.filter((column) => column.field !== "__actions__").map((column) => ({ value: column.field, label: column.headerName }));
  const visibleFields = params.visible || fields.map((field) => field.value);
  const shownColumns = columns.filter((column) => visibleFields.includes(column.field) || column.field === "__actions__");

  useEffect(() => {
    if (!loading && params.page > pageCount) {
      const next = new URLSearchParams(searchParams);
      next.set(`${prefix}.page`, String(pageCount));
      setSearchParams(next, { replace: true });
    }
  }, [loading, pageCount, params.page, prefix, searchParams, setSearchParams]);

  function valueOf(column, row) {
    return column.valueGetter ? column.valueGetter(row[column.field], row) : row[column.field];
  }

  return (
    <Stack gap="md">
      <Group align="end" grow wrap="wrap">
        <TextInput
          label={labels.toolbarQuickFilterLabel}
          placeholder={labels.toolbarQuickFilterPlaceholder}
          value={params.query}
          onChange={(event) => update({ q: event.currentTarget.value }, true)}
          aria-label={labels.toolbarQuickFilterLabel}
        />
        <NativeSelect
          label={labels.searchIn}
          value={params.searchField}
          onChange={(event) => update({ field: event.currentTarget.value }, true)}
          data={resource.searchFields.map((field) => ({ value: field, label: labels.fieldLabels[field] || field }))}
          aria-label={labels.searchIn}
        />
        {resource.quickFilters?.map((filter) => (
          <NativeSelect
            key={filter.field}
            label={labels.filterBy}
            value={params.filter.startsWith(`${filter.field}:`) ? params.filter.slice(filter.field.length + 1) : ""}
            onChange={(event) => update({ filter: event.currentTarget.value ? `${filter.field}:${event.currentTarget.value}` : "" }, true)}
            data={[
              { value: "", label: labels.allStatuses },
              ...filter.options.map((value) => ({ value, label: labels.optionLabels[value] || value })),
            ]}
            aria-label={labels.filterBy}
          />
        ))}
        <MultiSelect
          label={labels.toolbarColumns}
          data={fields}
          value={visibleFields}
          onChange={(value) => update({ columns: value.join(",") })}
          maw={360}
          maxDropdownHeight={220}
          aria-label={labels.toolbarColumns}
        />
      </Group>

      {loading ? <Group justify="center" p="xl"><Loader aria-label={labels.loading} /></Group> : (
        <ScrollArea>
          <Table striped highlightOnHover withTableBorder miw={720}>
            <Table.Thead>
              <Table.Tr>
                {shownColumns.map((column) => (
                  <Table.Th key={column.field} miw={column.minWidth}>
                    {column.sortable ? (
                      <Button
                        variant="subtle"
                        size="compact-sm"
                        onClick={() => update({
                          sort: column.field,
                          dir: params.sort === column.field && params.direction === "asc" ? "desc" : "asc",
                        })}
                        aria-label={`${labels.sortBy} ${column.headerName}`}
                      >
                        {column.headerName}{params.sort === column.field ? (params.direction === "asc" ? " ↑" : " ↓") : ""}
                      </Button>
                    ) : column.headerName}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.map((row, index) => (
                <Table.Tr key={getRowId(row, index)}>
                  {shownColumns.map((column) => (
                    <Table.Td key={column.field}>{column.renderCell({ row, value: valueOf(column, row) })}</Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      )}

      {!loading && total === 0 ? <Text c="dimmed">{params.query || params.filter ? labels.noResultsOverlayLabel : labels.noRowsLabel}</Text> : null}
      <Group justify="space-between" align="end" wrap="wrap">
        <Text size="sm" c="dimmed">{labels.resultCount({ from: total ? (currentPage - 1) * params.size + 1 : 0, to: Math.min(currentPage * params.size, total), total })}</Text>
        <NativeSelect
          label={labels.footerPaginationRowsPerPage}
          data={PAGE_SIZES.map((value) => ({ value: String(value), label: String(value) }))}
          value={String(params.size)}
          onChange={(event) => update({ size: event.currentTarget.value }, true)}
        />
        <Pagination total={pageCount} value={currentPage} onChange={(page) => update({ page })} aria-label={labels.pagination} />
      </Group>
    </Stack>
  );
}
