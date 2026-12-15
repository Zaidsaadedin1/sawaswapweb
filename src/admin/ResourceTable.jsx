import { useState } from "react";
import { Button, Group, Loader, MultiSelect, NativeSelect, Pagination, ScrollArea, Stack, Table, Text, TextInput } from "@mantine/core";

export default function ResourceTable({ rows, columns, loading, getRowId, initialState, localeText: labels }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(null);
  const [field, setField] = useState("");
  const [size, setSize] = useState(25);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(initialState.sorting.sortModel[0]);
  const searchable = columns.filter(c => c.filterable);
  const fields = searchable.map(c => ({ value:c.field, label:c.headerName }));
  const shown = columns.filter(c => !visible || visible.includes(c.field) || !c.filterable);
  const value = (c,r) => c.valueGetter ? c.valueGetter(r[c.field],r) : r[c.field];
  const filtered = rows.filter(row => searchable.some(c => (!field || field===c.field) && String(value(c,row) ?? "").toLocaleLowerCase().includes(query.toLocaleLowerCase())));
  const sortedBy = columns.find(c => c.field===sort?.field);
  if (sortedBy) filtered.sort((a,b) => sortedBy.sortComparator(value(sortedBy,a),value(sortedBy,b)) * (sort.sort==="asc" ? 1 : -1));
  const pages = Math.max(1,Math.ceil(filtered.length/size));
  const current = Math.min(page,pages);
  return <Stack><Group align="end">
    <TextInput label={labels.toolbarQuickFilterLabel} value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/>
    <NativeSelect label={labels.toolbarFilters} data={[{value:"",label:labels.toolbarColumns},...fields]} value={field} onChange={e=>{setField(e.target.value);setPage(1);}}/>
    <MultiSelect label={labels.toolbarColumns} data={fields} value={visible || fields.map(f=>f.value)} onChange={setVisible} maw={360} maxDropdownHeight={220}/>
  </Group>{loading ? <Loader/> : <ScrollArea><Table striped withTableBorder><Table.Thead><Table.Tr>{shown.map(c=><Table.Th key={c.field} miw={c.minWidth}>{c.sortable ? <Button variant="subtle" onClick={()=>setSort({field:c.field,sort:sort?.field===c.field && sort.sort==="asc"?"desc":"asc"})}>{c.headerName}{sort?.field===c.field ? (sort.sort==="asc"?" ↑":" ↓"):""}</Button>:c.headerName}</Table.Th>)}</Table.Tr></Table.Thead>
  <Table.Tbody>{filtered.slice((current-1)*size,current*size).map((row,index)=><Table.Tr key={getRowId(row,index)}>{shown.map(c=><Table.Td key={c.field}>{c.renderCell({row,value:value(c,row)})}</Table.Td>)}</Table.Tr>)}</Table.Tbody></Table></ScrollArea>}
  {!loading && !filtered.length && <Text>{rows.length ? labels.noResultsOverlayLabel : labels.noRowsLabel}</Text>}
  <Group justify="space-between"><NativeSelect label={labels.footerPaginationRowsPerPage} data={["10","25","50","100"]} value={String(size)} onChange={e=>{setSize(Number(e.target.value));setPage(1);}}/><Pagination total={pages} value={current} onChange={setPage}/></Group></Stack>;
}