import { useCallback, useEffect, useMemo, useState } from "react";
import { ActionIcon, Avatar, Badge, Box, Button, Card, Divider, Drawer, Flex, Image as PreviewImage, Indicator, NativeSelect, NavLink, Paper, Progress, SimpleGrid, Stack, Text, Textarea, TextInput, Title, Tooltip } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import ResourceTable from "../admin/ResourceTable";
import { AlertTriangle, Ban, BarChart3, Bell, Bookmark, ClipboardList, Columns3, Eye, Filter, GalleryHorizontal, Heart, Image, KeyRound, LayoutGrid, LogOut, Menu, MessageCircleMore, MessageSquare, Pencil, Plus, RefreshCw, ScanSearch, ScrollText, Send, ShieldAlert, ShieldCheck, SlidersHorizontal, Tag, Trash2, X, User, UserRound, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { adminResourceMap, adminResources } from "../admin/resources";
import { useAdminAuth } from "../context/useAdminAuth";
import { isArabicLanguage } from "../lib/isArabicLanguage";
const OVERVIEW_VIEW = "__overview__";
const AUDIT_ONLY_TABLES = new Set(["blocked_users", "terms_acceptance"]);
const ITEM_REVIEW_REASON_CODES = ["missing_details", "inappropriate_content", "prohibited_item", "duplicate_listing", "spam", "other"];
const DEFAULT_TABLE_ICON = LayoutGrid;
const TABLE_ICONS = {
  blocked_users: Ban,
  categories: Tag,
  favorites: Heart,
  filter_seed: Filter,
  item_filters: SlidersHorizontal,
  item_images: Image,
  items: GalleryHorizontal,
  match_messages: MessageSquare,
  matches: Users,
  notifications: Bell,
  offer_messages: Send,
  profiles: UserRound,
  reports: ShieldAlert,
  swipes: ScanSearch,
  terms_acceptance: ScrollText,
  trade_offers: ClipboardList,
  user_push_tokens: Bookmark
};
function getTableIcon(resource) {
  return TABLE_ICONS[resource.table] || DEFAULT_TABLE_ICON;
}
function isDateTimeField(resource, column) {
  return resource.fields?.[column]?.type === "datetime-local";
}
function formatDateTimeValue(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}
function isProbablyImageUrl(value) {
  if (typeof value !== "string") {
    return false;
  }
  const trimmedValue = value.trim().toLowerCase();
  return /^https?:\/\//.test(trimmedValue) && /\.(avif|gif|jpe?g|png|svg|webp)(\?|#|$)/.test(trimmedValue);
}
function extractMessageImages(message) {
  if (!message || typeof message !== "object") {
    return [];
  }
  const imageCandidates = [];
  Object.entries(message).forEach(([key, value]) => {
    if (key === "sender_avatar_url") {
      return;
    }
    if (typeof value === "string" && isProbablyImageUrl(value)) {
      imageCandidates.push(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(entry => {
        if (typeof entry === "string" && isProbablyImageUrl(entry)) {
          imageCandidates.push(entry);
        } else if (entry && typeof entry === "object") {
          Object.values(entry).forEach(nestedValue => {
            if (typeof nestedValue === "string" && isProbablyImageUrl(nestedValue)) {
              imageCandidates.push(nestedValue);
            }
          });
        }
      });
    }
  });
  return uniqueValues(imageCandidates);
}
function getModerationDisplayValue(resource, column, row) {
  if (column === "moderation_status") {
    if (resource.table === "items") {
      if (row.accepted === true) {
        return "accepted";
      }
      if (row.accepted === false) {
        return "rejected";
      }
    }
  }
  return row[column];
}
function formatValue(resource, column, row) {
  const value = getModerationDisplayValue(resource, column, row);
  if (value == null || value === "") {
    return "—";
  }
  if (isDateTimeField(resource, column)) {
    return formatDateTimeValue(value);
  }
  if (Array.isArray(value)) {
    return value.map(entry => {
      if (typeof entry === "string") {
        return entry;
      }
      if (entry && typeof entry === "object") {
        return entry.image_url || JSON.stringify(entry);
      }
      return String(entry);
    }).join(", ");
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  return String(value);
}
function compareValues(left, right) {
  if (left == null || left === "") {
    return right == null || right === "" ? 0 : 1;
  }
  if (right == null || right === "") {
    return -1;
  }
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }
  const leftDate = Date.parse(left);
  const rightDate = Date.parse(right);
  if (!Number.isNaN(leftDate) && !Number.isNaN(rightDate)) {
    return leftDate - rightDate;
  }
  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base"
  });
}
function getColumnList(resource, rows) {
  const declaredColumns = Object.keys(resource.fields);
  const rowColumns = Array.from(new Set(rows.flatMap(row => Object.keys(row || {})).filter(column => !declaredColumns.includes(column))));
  return [...declaredColumns, ...rowColumns];
}
function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)));
}
function getProfileName(profile, fallbackId = "") {
  if (!profile) {
    return fallbackId || "Unknown user";
  }
  return profile.full_name || profile.username || fallbackId || profile.id;
}
async function loadProfilesMap(supabase, userIds) {
  const nextUserIds = uniqueValues(userIds);
  if (nextUserIds.length === 0) {
    return {};
  }
  const {
    data,
    error
  } = await supabase.from("profiles").select("id, full_name, username, avatar_url").in("id", nextUserIds);
  if (error) {
    throw error;
  }
  return Object.fromEntries((data || []).map(profile => [profile.id, profile]));
}
function getUniqueConversationIds(rows, key) {
  return uniqueValues((rows || []).map(row => row?.[key]));
}
function groupRowsBy(rows, key) {
  return rows.reduce((accumulator, row) => {
    const groupKey = row[key];
    if (!groupKey) {
      return accumulator;
    }
    if (!accumulator[groupKey]) {
      accumulator[groupKey] = [];
    }
    accumulator[groupKey].push(row);
    return accumulator;
  }, {});
}
function buildConversationThread(messages, profilesById) {
  return (messages || []).map(messageRow => `${getProfileName(profilesById[messageRow.sender_id], messageRow.sender_id)}: ${messageRow.message}`).join("\n\n");
}
async function enrichMatchRows(rows, supabase) {
  const matchIds = uniqueValues(rows.map(row => row.id));
  const itemIds = uniqueValues(rows.map(row => row.item_id));
  const userIds = uniqueValues(rows.flatMap(row => [row.owner_id, row.interested_user_id]));
  const [profilesById, itemsResult, itemImagesResult, matchMessagesResult] = await Promise.all([loadProfilesMap(supabase, userIds), itemIds.length ? supabase.from("items").select("id, title, status").in("id", itemIds) : Promise.resolve({
    data: [],
    error: null
  }), itemIds.length ? supabase.from("item_images").select("item_id, image_url, sort_order, is_main").in("item_id", itemIds).order("is_main", {
    ascending: false
  }).order("sort_order", {
    ascending: true
  }) : Promise.resolve({
    data: [],
    error: null
  }), matchIds.length ? supabase.from("match_messages").select("id, match_id, sender_id, message, created_at").in("match_id", matchIds).order("created_at", {
    ascending: true
  }) : Promise.resolve({
    data: [],
    error: null
  })]);
  if (itemsResult.error) {
    throw itemsResult.error;
  }
  if (itemImagesResult.error) {
    throw itemImagesResult.error;
  }
  if (matchMessagesResult.error) {
    throw matchMessagesResult.error;
  }
  const itemsById = Object.fromEntries((itemsResult.data || []).map(item => [item.id, item]));
  const imagesByItemId = groupRowsBy(itemImagesResult.data || [], "item_id");
  const messagesByMatchId = groupRowsBy(matchMessagesResult.data || [], "match_id");
  return rows.map(row => {
    const ownerProfile = profilesById[row.owner_id];
    const interestedProfile = profilesById[row.interested_user_id];
    const item = itemsById[row.item_id];
    const itemImage = imagesByItemId[row.item_id]?.[0]?.image_url || "";
    return {
      ...row,
      owner_name: getProfileName(ownerProfile, row.owner_id),
      owner_avatar_url: ownerProfile?.avatar_url || "",
      interested_user_name: getProfileName(interestedProfile, row.interested_user_id),
      interested_user_avatar_url: interestedProfile?.avatar_url || "",
      item_title: item?.title || row.item_id,
      item_status: item?.status || "",
      item_image_url: itemImage,
      owner_profile_preview: {
        id: row.owner_id,
        label: getProfileName(ownerProfile, row.owner_id),
        imageUrl: ownerProfile?.avatar_url || "",
        table: "profiles"
      },
      interested_profile_preview: {
        id: row.interested_user_id,
        label: getProfileName(interestedProfile, row.interested_user_id),
        imageUrl: interestedProfile?.avatar_url || "",
        table: "profiles"
      },
      matched_item_preview: {
        id: row.item_id,
        label: item?.title || row.item_id,
        imageUrl: itemImage,
        secondary: item?.status || "",
        table: "items"
      },
      conversation_participants: `${getProfileName(ownerProfile, row.owner_id)} <-> ${getProfileName(interestedProfile, row.interested_user_id)}`,
      conversation_thread: buildConversationThread(messagesByMatchId[row.id], profilesById)
    };
  });
}
async function enrichMatchMessageRows(rows, supabase) {
  const matchIds = uniqueValues(rows.map(row => row.match_id));
  const {
    data: matches,
    error: matchesError
  } = await supabase.from("matches").select("id, owner_id, interested_user_id").in("id", matchIds);
  if (matchesError) {
    throw matchesError;
  }
  const matchesById = Object.fromEntries((matches || []).map(matchRow => [matchRow.id, matchRow]));
  const userIds = uniqueValues(rows.flatMap(row => {
    const matchRow = matchesById[row.match_id];
    return [row.sender_id, matchRow?.owner_id, matchRow?.interested_user_id];
  }));
  const [profilesById, allMessagesResult] = await Promise.all([loadProfilesMap(supabase, userIds), matchIds.length ? supabase.from("match_messages").select("id, match_id, sender_id, message, created_at").in("match_id", matchIds).order("created_at", {
    ascending: true
  }) : Promise.resolve({
    data: [],
    error: null
  })]);
  if (allMessagesResult.error) {
    throw allMessagesResult.error;
  }
  const messagesByMatchId = groupRowsBy(allMessagesResult.data || [], "match_id");
  return rows.map(row => {
    const matchRow = matchesById[row.match_id];
    const ownerProfile = profilesById[matchRow?.owner_id];
    const interestedProfile = profilesById[matchRow?.interested_user_id];
    const senderProfile = profilesById[row.sender_id];
    return {
      ...row,
      sender_name: getProfileName(senderProfile, row.sender_id),
      conversation_participants: `${getProfileName(ownerProfile, matchRow?.owner_id)} <-> ${getProfileName(interestedProfile, matchRow?.interested_user_id)}`,
      conversation_thread: buildConversationThread(messagesByMatchId[row.match_id], profilesById)
    };
  });
}
async function enrichOfferMessageRows(rows, supabase) {
  const offerIds = uniqueValues(rows.map(row => row.offer_id));
  const {
    data: offers,
    error: offersError
  } = await supabase.from("trade_offers").select("id, requester_id, owner_id").in("id", offerIds);
  if (offersError) {
    throw offersError;
  }
  const offersById = Object.fromEntries((offers || []).map(offerRow => [offerRow.id, offerRow]));
  const userIds = uniqueValues(rows.flatMap(row => {
    const offerRow = offersById[row.offer_id];
    return [row.sender_id, offerRow?.requester_id, offerRow?.owner_id];
  }));
  const [profilesById, allMessagesResult] = await Promise.all([loadProfilesMap(supabase, userIds), offerIds.length ? supabase.from("offer_messages").select("id, offer_id, sender_id, message, created_at").in("offer_id", offerIds).order("created_at", {
    ascending: true
  }) : Promise.resolve({
    data: [],
    error: null
  })]);
  if (allMessagesResult.error) {
    throw allMessagesResult.error;
  }
  const messagesByOfferId = groupRowsBy(allMessagesResult.data || [], "offer_id");
  return rows.map(row => {
    const offerRow = offersById[row.offer_id];
    const requesterProfile = profilesById[offerRow?.requester_id];
    const ownerProfile = profilesById[offerRow?.owner_id];
    const senderProfile = profilesById[row.sender_id];
    return {
      ...row,
      sender_name: getProfileName(senderProfile, row.sender_id),
      conversation_participants: `${getProfileName(requesterProfile, offerRow?.requester_id)} <-> ${getProfileName(ownerProfile, offerRow?.owner_id)}`,
      conversation_thread: buildConversationThread(messagesByOfferId[row.offer_id], profilesById)
    };
  });
}
async function enrichSwipeRows(rows, supabase) {
  const itemIds = uniqueValues(rows.map(row => row.item_id));
  const {
    data: items,
    error: itemsError
  } = await supabase.from("items").select("id, title, owner_id").in("id", itemIds);
  if (itemsError) {
    throw itemsError;
  }
  const itemsById = Object.fromEntries((items || []).map(itemRow => [itemRow.id, itemRow]));
  const userIds = uniqueValues(rows.flatMap(row => [row.user_id, itemsById[row.item_id]?.owner_id]));
  const profilesById = await loadProfilesMap(supabase, userIds);
  return rows.map(row => ({
    ...row,
    user_name: getProfileName(profilesById[row.user_id], row.user_id),
    item_title: itemsById[row.item_id]?.title || row.item_id,
    item_owner_name: getProfileName(profilesById[itemsById[row.item_id]?.owner_id], itemsById[row.item_id]?.owner_id)
  }));
}
async function enrichAdminRows(resource, rows, supabase) {
  switch (resource.table) {
    case "matches":
      return enrichMatchRows(rows, supabase);
    case "match_messages":
      return enrichMatchMessageRows(rows, supabase);
    case "offer_messages":
      return enrichOfferMessageRows(rows, supabase);
    case "swipes":
      return enrichSwipeRows(rows, supabase);
    default:
      return rows;
  }
}
function toInputValue(value, type) {
  if (value == null) {
    return type === "boolean" ? false : "";
  }
  if (type === "boolean") {
    return Boolean(value);
  }
  if (type === "json") {
    return JSON.stringify(value, null, 2);
  }
  if (type === "datetime-local") {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  return String(value);
}
function parseInputValue(value, type) {
  if (type === "boolean") {
    return Boolean(value);
  }
  if (value === "") {
    return null;
  }
  if (type === "number") {
    return Number(value);
  }
  if (type === "json") {
    return JSON.parse(value);
  }
  if (type === "datetime-local") {
    return new Date(value).toISOString();
  }
  return value;
}
function buildInitialForm(resource, record = null) {
  return Object.fromEntries(Object.entries(resource.fields).map(([fieldName, fieldConfig]) => [fieldName, fieldConfig.getInitialValue ? fieldConfig.getInitialValue(record) : toInputValue(record?.[fieldName], fieldConfig.type)]));
}
function isFieldVisible(fieldConfig, formState) {
  if (fieldConfig.hideInForm) {
    return false;
  }
  if (!fieldConfig.showWhen) {
    return true;
  }
  return Boolean(fieldConfig.showWhen(formState));
}
function isFieldRequired(fieldConfig, formState) {
  if (fieldConfig.requiredWhen) {
    return Boolean(fieldConfig.requiredWhen(formState));
  }
  return Boolean(fieldConfig.required);
}
function isFieldVisibleInMode(resource, fieldName, fieldConfig, formState, mode) {
  if (!isFieldVisible(fieldConfig, formState)) {
    return false;
  }
  if (mode === "view") {
    return true;
  }
  if (mode === "create" && fieldConfig.hideInCreate) {
    return false;
  }
  if (mode === "edit" && fieldConfig.hideInEdit) {
    return false;
  }
  const allowedFields = resource.formFields?.[mode];
  if (Array.isArray(allowedFields) && !allowedFields.includes(fieldName)) {
    return false;
  }
  return !fieldConfig.readOnly;
}
function getResourceLabel(t, resource) {
  return t(`admin.tables.${resource.table}.label`, {
    defaultValue: resource.label
  });
}
function getFieldLabel(t, resource, fieldName) {
  return t(`admin.tables.${resource.table}.fields.${fieldName}`, {
    defaultValue: fieldName.replaceAll("_", " ")
  });
}
function getOptionLabel(t, value) {
  if (typeof value === "boolean") {
    return t(`admin.options.${value}`, {
      defaultValue: value ? "True" : "False"
    });
  }
  if (value == null || value === "") {
    return t("admin.options.empty", {
      defaultValue: "—"
    });
  }
  return t(`admin.options.${value}`, {
    defaultValue: String(value)
  });
}
function getGridLocaleText(t) {
  return {
    toolbarColumns: t("admin.grid.toolbarColumns"),
    toolbarFilters: t("admin.grid.toolbarFilters"),
    toolbarDensity: t("admin.grid.toolbarDensity"),
    toolbarExport: t("admin.grid.toolbarExport"),
    toolbarQuickFilterPlaceholder: t("admin.grid.toolbarQuickFilterPlaceholder"),
    toolbarQuickFilterLabel: t("admin.grid.toolbarQuickFilterLabel"),
    toolbarQuickFilterDeleteIconLabel: t("admin.grid.toolbarQuickFilterDeleteIconLabel"),
    columnsManagementSearchTitle: t("admin.grid.columnsManagementSearchTitle"),
    columnsManagementNoColumns: t("admin.grid.columnsManagementNoColumns"),
    columnsManagementShowHideAllText: t("admin.grid.columnsManagementShowHideAllText"),
    filterPanelAddFilter: t("admin.grid.filterPanelAddFilter"),
    filterPanelDeleteIconLabel: t("admin.grid.filterPanelDeleteIconLabel"),
    filterPanelOperator: t("admin.grid.filterPanelOperator"),
    filterPanelColumns: t("admin.grid.filterPanelColumns"),
    filterPanelInputLabel: t("admin.grid.filterPanelInputLabel"),
    filterPanelInputPlaceholder: t("admin.grid.filterPanelInputPlaceholder"),
    noRowsLabel: t("admin.grid.noRowsLabel"),
    noResultsOverlayLabel: t("admin.grid.noResultsOverlayLabel"),
    footerRowSelected: count => t("admin.grid.footerRowSelected", {
      count
    }),
    footerTotalRows: t("admin.grid.footerTotalRows"),
    footerPaginationRowsPerPage: t("admin.grid.footerPaginationRowsPerPage"),
    MuiTablePagination: {
      labelDisplayedRows: ({
        from,
        to,
        count
      }) => t("admin.grid.footerPaginationDisplayedRows", {
        from,
        to,
        count: count === -1 ? `more than ${to}` : count
      })
    }
  };
}
function isAuditOnlyResource(resource) {
  return AUDIT_ONLY_TABLES.has(resource.table);
}
function getRowId(resource, row, index = 0) {
  return String(row?.[resource.primaryKey] ?? row?.id ?? `${resource.table}-${index}-${row?.created_at || row?.accepted_at || "row"}`);
}
function buildCsv(rows) {
  if (rows.length === 0) {
    return "";
  }
  const headers = Object.keys(rows[0]);
  const escapeCell = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [headers.join(","), ...rows.map(row => headers.map(header => escapeCell(row[header])).join(","))].join("\n");
}
function downloadCsv(filename, rows) {
  const csv = buildCsv(rows);
  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
function withTradeOfferReviewFields(resource, payload) {
  return payload;
}
async function withItemModerationFields(resource, payload, formState, supabase, t) {
  if (resource.table !== "items") {
    return payload;
  }
  if (formState.moderation_status === "accepted") {
    return {
      ...payload,
      accepted: true,
      review_reason_id: null,
      admin_moderated_at: new Date().toISOString()
    };
  }
  if (formState.moderation_status === "rejected") {
    const selectedReasonCode = formState.review_reason_code;
    if (!selectedReasonCode) {
      throw new Error(t("admin.messages.reviewReasonRequired"));
    }
    const {
      data: reviewReason,
      error: reviewReasonError
    } = await supabase.from("item_review_reasons").select("id").eq("code", selectedReasonCode).maybeSingle();
    if (reviewReasonError) {
      throw reviewReasonError;
    }
    if (!reviewReason?.id) {
      throw new Error(t("admin.messages.reviewReasonNotFound", {
        code: selectedReasonCode
      }));
    }
    return {
      ...payload,
      accepted: false,
      review_reason_id: reviewReason.id,
      admin_moderated_at: new Date().toISOString()
    };
  }
  return {
    ...payload,
    accepted: null,
    review_reason_id: null
  };
}
async function normalizePayload(resource, payload, formState, supabase, t) {
  const withTradeOfferFields = withTradeOfferReviewFields(resource, payload, formState);
  return withItemModerationFields(resource, withTradeOfferFields, formState, supabase, t);
}
function prunePayloadToExistingColumns(record, payload) {
  if (!record || !payload || typeof payload !== "object") {
    return payload;
  }
  return Object.fromEntries(Object.entries(payload).filter(([key]) => key in record));
}
function ensureMutationTouchedRows(data, operationLabel) {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`${operationLabel} did not affect any rows. This usually means a Row Level Security policy is blocking the action.`);
  }
}
function getValueTone(value) {
  const normalized = String(value || "").toLowerCase();
  if (["accepted", "approved", "resolved", "active", "completed", "true", "verified"].includes(normalized)) {
    return "success";
  }
  if (["pending", "reviewing", "warned"].includes(normalized)) {
    return "warning";
  }
  if (["rejected", "cancelled", "dismissed", "blocked", "suspended", "banned", "false", "deleted"].includes(normalized)) {
    return "error";
  }
  return "default";
}
function StatusChip({
  value
}) {
  const {
    t
  } = useTranslation();
  const tone = getValueTone(value);
  const colorMap = {
    success: "success",
    warning: "warning",
    error: "error",
    default: "default"
  };
  return <Badge size="sm" color={colorMap[tone]}>{getOptionLabel(t, value)}</Badge>;
}
function CellPreview({
  resource,
  column,
  row
}) {
  const {
    t
  } = useTranslation();
  const value = getModerationDisplayValue(resource, column, row);
  if (column === "item_images_preview" && Array.isArray(value) && value.length > 0) {
    return <Flex direction="row" gap="sm">
        {value.slice(0, 3).map((image, index) => <PreviewImage key={`${row.id || row.item_id || "image"}-${index}`} src={image.image_url} alt={t("admin.messages.imagePreviewAlt", {
        index: index + 1
      })} w="4rem" h="4rem" fit="cover" />)}
      </Flex>;
  }
  if (typeof value === "boolean") {
    return <StatusChip value={value ? "true" : "false"} />;
  }
  if (typeof value === "string" && isProbablyImageUrl(value)) {
    return <PreviewImage src={value} alt={column} w="4rem" h="4rem" fit="cover" />;
  }
  if (typeof value === "string" && ["status", "moderation_status", "reason"].includes(column)) {
    return <StatusChip value={value} />;
  }
  return <Text size="sm">
      {formatValue(resource, column, row)}
    </Text>;
}
function LinkedRecordCell({
  value,
  onOpen
}) {
  if (!value || typeof value !== "object") {
    return <Text size="sm">—</Text>;
  }
  const imageAlt = value.label || value.id || "preview";
  return <Flex direction="row" gap="sm" align={"center"}>
      {value.imageUrl ? <PreviewImage src={value.imageUrl} alt={imageAlt} w="4rem" h="4rem" fit="cover" /> : <Avatar src="" alt={imageAlt}>
          {String(value.label || value.id || "?").charAt(0)}
        </Avatar>}
      <Box>
        <Text size="sm">
          {value.label || value.id}
        </Text>
        {value.secondary ? <Text size="xs" c="dimmed">
            {value.secondary}
          </Text> : null}
      </Box>
      <Tooltip label={"Open record"}>
        <ActionIcon size="sm" onClick={onOpen}>
          <Eye size={16} />
        </ActionIcon>
      </Tooltip>
    </Flex>;
}
function FormField({
  resource,
  fieldName,
  fieldConfig,
  value,
  onChange,
  readOnly,
  required
}) {
  const {
    t
  } = useTranslation();
  const label = getFieldLabel(t, resource, fieldName);
  const options = fieldConfig.options || (fieldName === "review_reason_code" ? ITEM_REVIEW_REASON_CODES : []);
  if (fieldConfig.type === "boolean") {
    return <NativeSelect label={label} value={value ? "true" : "false"} onChange={event => onChange(event.target.value === "true")} disabled={readOnly} data={["true", "false"].map(value => ({
      value,
      label: t("admin.options." + value)
    }))} />;
  }
  if (fieldConfig.type === "select") {
    return <NativeSelect label={label} value={value} onChange={event => onChange(event.target.value)} disabled={readOnly} required={required} data={[{
      value: "",
      label: t("admin.form.select")
    }, ...options.map(option => ({
      value: typeof option === "string" ? option : option.value,
      label: typeof option === "string" ? getOptionLabel(t, option) : option.label
    }))]} />;
  }
  const multiline = fieldConfig.type === "textarea" || fieldConfig.type === "json";
  const Field = multiline ? Textarea : TextInput;
  return <Field size="sm" label={label} value={value} onChange={event => onChange(event.target.value)} minRows={multiline ? fieldConfig.type === "json" ? 6 : 4 : undefined} type={multiline ? "text" : fieldConfig.type || "text"} required={required} step={fieldConfig.step} readOnly={readOnly} />;
}
function PanelDrawer({
  open,
  title,
  subtitle,
  onClose,
  children
}) {
  const {
    i18n,
    t
  } = useTranslation();
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  return <Drawer onClose={onClose} opened={open} position={isArabic ? "left" : "right"} size="lg">
      <Box>
        <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
          <Box>
            <Text size="sm" fw="700">
              {subtitle}
            </Text>
            <Title order={4}>{title}</Title>
          </Box>
          <ActionIcon onClick={onClose} aria-label={t("admin.actions.close")}>
            <Menu size={18} />
          </ActionIcon>
        </Flex>
        <Divider />
        <Box>{children}</Box>
      </Box>
    </Drawer>;
}
function ResourceFormDrawer({
  open,
  resource,
  mode,
  record,
  onClose,
  onSubmit,
  busy,
  supabase
}) {
  const {
    t
  } = useTranslation();
  const [formState, setFormState] = useState(() => buildInitialForm(resource, record));
  const [error, setError] = useState("");
  const resourceLabel = getResourceLabel(t, resource);
  const isViewMode = mode === "view";
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = {};
      Object.entries(resource.fields).forEach(([fieldName, fieldConfig]) => {
        if (isViewMode || !isFieldVisibleInMode(resource, fieldName, fieldConfig, formState, mode) || fieldConfig.virtual) {
          return;
        }
        if (isFieldRequired(fieldConfig, formState) && formState[fieldName] === "") {
          throw new Error(t("admin.messages.requiredField", {
            field: getFieldLabel(t, resource, fieldName)
          }));
        }
        payload[fieldName] = parseInputValue(formState[fieldName], fieldConfig.type);
      });
      await onSubmit(payload, formState);
    } catch (submitError) {
      setError(submitError.message || t("admin.messages.saveError"));
    }
  }
  return <PanelDrawer open={open} title={mode === "create" ? t("admin.drawer.addTitle", {
    resource: resourceLabel
  }) : mode === "edit" ? t("admin.drawer.editTitle", {
    resource: resourceLabel
  }) : t("admin.drawer.viewTitle", {
    resource: resourceLabel
  })} subtitle={resource.table} onClose={onClose}>
      <Stack component="form" onSubmit={handleSubmit} gap="sm">
        {error ? <Badge color="red">{error}</Badge> : null}

        <SimpleGrid cols={{
        base: 1,
        lg: 2
      }}>
          {Object.entries(resource.fields).map(([fieldName, fieldConfig]) => {
          if (!isFieldVisibleInMode(resource, fieldName, fieldConfig, formState, mode)) {
            return null;
          }
          return <Box key={fieldName}>
                <FormField resource={resource} fieldName={fieldName} fieldConfig={fieldConfig} value={formState[fieldName]} onChange={nextValue => setFormState(current => ({
              ...current,
              [fieldName]: nextValue
            }))} readOnly={fieldConfig.readOnly || isViewMode} required={isFieldRequired(fieldConfig, formState)} supabase={supabase} />
              </Box>;
        })}
        </SimpleGrid>

        {!isViewMode ? <Flex direction="row" gap="sm" justify={"flex-end"}>
            <Button variant="outline" onClick={onClose}>
              {t("admin.actions.cancel")}
            </Button>
            <Button variant="filled" type="submit" disabled={busy}>
              {busy ? t("admin.actions.saving") : t("admin.actions.save")}
            </Button>
          </Flex> : null}
      </Stack>
    </PanelDrawer>;
}
function PasswordResetDrawer({
  open,
  record,
  onClose,
  onSubmit,
  busy
}) {
  const {
    t
  } = useTranslation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(t("admin.messages.passwordTooShort"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("admin.messages.passwordMismatch"));
      return;
    }
    try {
      await onSubmit(password);
    } catch (submitError) {
      setError(submitError.message || t("admin.messages.passwordResetError"));
    }
  }
  return <PanelDrawer open={open} title={t("admin.drawer.resetPasswordTitle")} subtitle={record?.username || record?.full_name || record?.id || ""} onClose={onClose}>
      <Stack component="form" onSubmit={handleSubmit} gap="sm">
        {error ? <Badge color="red">{error}</Badge> : null}
        <TextInput size="sm" label={t("admin.fields.password")} type="password" value={password} onChange={event => setPassword(event.target.value)} />
        <TextInput size="sm" label={t("admin.fields.confirm_password")} type="password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} />
        <Flex direction="row" gap="sm" justify={"flex-end"}>
          <Button variant="outline" onClick={onClose}>
            {t("admin.actions.cancel")}
          </Button>
          <Button variant="filled" type="submit" disabled={busy}>
            {busy ? t("admin.actions.saving") : t("admin.actions.resetPassword")}
          </Button>
        </Flex>
      </Stack>
    </PanelDrawer>;
}
function hasMessageThread(resource) {
  return ["matches", "match_messages", "trade_offers", "offer_messages"].includes(resource.table);
}
async function loadConversation(resource, row, supabase) {
  const isMatchConversation = ["matches", "match_messages"].includes(resource.table);
  const messageTable = isMatchConversation ? "match_messages" : "offer_messages";
  const foreignKey = isMatchConversation ? "match_id" : "offer_id";
  const threadTable = isMatchConversation ? "matches" : "trade_offers";
  const primaryId = resource.table === "matches" || resource.table === "trade_offers" ? row.id : row[foreignKey];
  const firstUserKey = isMatchConversation ? "owner_id" : "requester_id";
  const secondUserKey = isMatchConversation ? "interested_user_id" : "owner_id";
  const titleFallback = row.conversation_participants || `${resource.label} ${primaryId}`;
  let participantThread = row;
  if (resource.table === "match_messages" || resource.table === "offer_messages") {
    const {
      data: threadRow,
      error: threadError
    } = await supabase.from(threadTable).select(`id, ${firstUserKey}, ${secondUserKey}`).eq("id", primaryId).maybeSingle();
    if (threadError) {
      throw threadError;
    }
    participantThread = {
      ...row,
      ...threadRow
    };
  }
  const firstUserId = participantThread?.[firstUserKey];
  const secondUserId = participantThread?.[secondUserKey];
  if (!firstUserId || !secondUserId) {
    const {
      data,
      error
    } = await supabase.from(messageTable).select("*").eq(foreignKey, primaryId).order("created_at", {
      ascending: true
    });
    if (error) {
      throw error;
    }
    const profilesById = await loadProfilesMap(supabase, uniqueValues((data || []).map(entry => entry.sender_id)));
    return {
      title: titleFallback,
      subtitle: `${messageTable} / ${primaryId}`,
      messages: (data || []).map(entry => ({
        ...entry,
        sender_name: getProfileName(profilesById[entry.sender_id], entry.sender_id),
        sender_avatar_url: profilesById[entry.sender_id]?.avatar_url || "",
        thread_label: `${messageTable} / ${entry[foreignKey]}`,
        image_urls: extractMessageImages(entry)
      }))
    };
  }
  const {
    data: relatedThreads,
    error: relatedThreadsError
  } = await supabase.from(threadTable).select(`id, ${firstUserKey}, ${secondUserKey}`).in(firstUserKey, [firstUserId, secondUserId]).in(secondUserKey, [firstUserId, secondUserId]);
  if (relatedThreadsError) {
    throw relatedThreadsError;
  }
  const relevantThreadIds = getUniqueConversationIds((relatedThreads || []).filter(entry => {
    const left = participantThread?.[firstUserKey] ?? firstUserId;
    const right = participantThread?.[secondUserKey] ?? secondUserId;
    return entry[firstUserKey] === left && entry[secondUserKey] === right || entry[firstUserKey] === right && entry[secondUserKey] === left;
  }), "id");
  const threadIds = relevantThreadIds.length > 0 ? relevantThreadIds : [primaryId];
  const {
    data,
    error
  } = await supabase.from(messageTable).select("*").in(foreignKey, threadIds).order("created_at", {
    ascending: true
  });
  if (error) {
    throw error;
  }
  const profilesById = await loadProfilesMap(supabase, uniqueValues([firstUserId, secondUserId, ...(data || []).map(entry => entry.sender_id)]));
  const title = `${getProfileName(profilesById[firstUserId], firstUserId)} <-> ${getProfileName(profilesById[secondUserId], secondUserId)}`;
  const subtitle = threadIds.length > 1 ? `${messageTable} / ${threadIds.length} threads` : `${messageTable} / ${primaryId}`;
  return {
    title,
    subtitle,
    participant_ids: [firstUserId, secondUserId],
    messages: (data || []).map(entry => ({
      ...entry,
      sender_name: getProfileName(profilesById[entry.sender_id], entry.sender_id),
      sender_avatar_url: profilesById[entry.sender_id]?.avatar_url || "",
      thread_label: `${messageTable} / ${entry[foreignKey]}`,
      image_urls: extractMessageImages(entry)
    }))
  };
}
function ConversationDrawer({
  open,
  title,
  subtitle,
  messages,
  loading,
  error,
  onClose
}) {
  const {
    t
  } = useTranslation();
  const participantIds = uniqueValues(messages.map(message => message.sender_id));
  return <PanelDrawer open={open} title={title || t("admin.actions.messages")} subtitle={subtitle || t("admin.conversation.subtitleFallback")} onClose={onClose}>
      <Stack gap="sm">
        {loading ? <Text size="sm" c="dimmed">{t("admin.conversation.loading")}</Text> : null}
        {error ? <Badge color="red">{error}</Badge> : null}
        {!loading && !error && messages.length === 0 ? <Text size="sm" c="dimmed">{t("admin.conversation.empty")}</Text> : null}
        {!loading && !error && messages.map(message => (() => {
        const senderIndex = participantIds.indexOf(message.sender_id);
        const isLeftSide = senderIndex <= 0;
        return <Flex key={message.id} direction="row" gap="sm" align={"flex-start"}>
              {isLeftSide ? <Avatar src={message.sender_avatar_url} alt={message.sender_name}>
                  {message.sender_name?.[0] || t("admin.conversation.unknownInitial")}
                </Avatar> : null}
              <Box>
                <Text size="sm" fw="700">{message.sender_name}</Text>
                <Text size="sm">
                  {message.message}
                </Text>
                {Array.isArray(message.image_urls) && message.image_urls.length > 0 ? <Flex direction="row" gap="sm">
                    {message.image_urls.map((imageUrl, index) => <PreviewImage key={`${message.id}-image-${index}`} src={imageUrl} alt={t("admin.messages.imagePreviewAlt", {
                index: index + 1
              })} w="4rem" h="4rem" fit="cover" />)}
                  </Flex> : null}
                {message.thread_label ? <Text size="xs" c="dimmed">
                    {message.thread_label}
                  </Text> : null}
                <Text size="xs" c="dimmed">
                  {formatDateTimeValue(message.created_at)}
                </Text>
              </Box>
              {!isLeftSide ? <Avatar src={message.sender_avatar_url} alt={message.sender_name}>
                  {message.sender_name?.[0] || t("admin.conversation.unknownInitial")}
                </Avatar> : null}
            </Flex>;
      })())}
      </Stack>
    </PanelDrawer>;
}
function SummaryCard({
  title,
  value,
  hint,
  icon: Icon
}) {
  return <Card withBorder p="lg">
      <Box>
        <Flex direction="row" gap="sm" align={"flex-start"} justify={"space-between"}>
          <Box>
            <Text size="sm" fw="700" c="dimmed">
              {title}
            </Text>
            <Title order={4}>
              {value}
            </Title>
            <Text size="sm" c="dimmed">
              {hint}
            </Text>
          </Box>
          <Box>
            <Icon size={20} />
          </Box>
        </Flex>
      </Box>
    </Card>;
}
function OverviewMetricRow({
  label,
  value,
  helper,
  progress
}) {
  return <Paper withBorder p="lg">
      <Stack gap="sm">
        <Flex direction="row" gap="sm" align={"baseline"} justify={"space-between"}>
          <Text size="sm" fw="700" c="dimmed">
            {label}
          </Text>
          <Title order={4}>
            {value}
          </Title>
        </Flex>
        {typeof progress === "number" ? <Progress value={Math.max(0, Math.min(progress, 100))} /> : null}
        <Text size="sm" c="dimmed">
          {helper}
        </Text>
      </Stack>
    </Paper>;
}
function OverviewPanel({
  supabase,
  onOpenResource
}) {
  const {
    t
  } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatedAt, setGeneratedAt] = useState(() => Date.now());
  const [snapshot, setSnapshot] = useState({
    items: [],
    reports: [],
    offers: [],
    profiles: [],
    matches: []
  });
  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [itemsResult, reportsResult, offersResult, profilesResult, matchesResult] = await Promise.all([supabase.from("items").select("id, title, accepted, status, created_at"), supabase.from("reports").select("id, status, reason, created_at, details"), supabase.from("trade_offers").select("id, status, created_at"), supabase.from("profiles").select("id, full_name, username, is_admin, created_at, moderation_status"), supabase.from("matches").select("id, status, updated_at")]);
      for (const result of [itemsResult, reportsResult, offersResult, profilesResult, matchesResult]) {
        if (result.error) {
          throw result.error;
        }
      }
      setSnapshot({
        items: itemsResult.data || [],
        reports: reportsResult.data || [],
        offers: offersResult.data || [],
        profiles: profilesResult.data || [],
        matches: matchesResult.data || []
      });
      setGeneratedAt(Date.now());
    } catch (loadError) {
      setError(loadError.message || t("admin.overview.messages.loadError"));
    } finally {
      setLoading(false);
    }
  }, [supabase, t]);
  useEffect(() => {
    queueMicrotask(() => {
      void loadSnapshot();
    });
  }, [loadSnapshot]);
  const now = generatedAt;
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const newItems = snapshot.items.filter(item => new Date(item.created_at).getTime() >= weekAgo).length;
  const pendingItems = snapshot.items.filter(item => item.accepted == null && item.status !== "deleted").length;
  const rejectedItems = snapshot.items.filter(item => item.accepted === false).length;
  const openReports = snapshot.reports.filter(report => ["open", "reviewing"].includes(report.status)).length;
  const overdueReports = snapshot.reports.filter(report => ["open", "reviewing"].includes(report.status) && new Date(report.created_at).getTime() < dayAgo).length;
  const pendingOffers = snapshot.offers.filter(offer => offer.status === "pending").length;
  const newUsers = snapshot.profiles.filter(profile => new Date(profile.created_at).getTime() >= weekAgo).length;
  const activeMatches = snapshot.matches.filter(match => match.status === "active").length;
  const moderatedItems = snapshot.items.filter(item => item.accepted != null).length;
  const acceptedItems = snapshot.items.filter(item => item.accepted === true).length;
  const acceptanceRate = moderatedItems ? Math.round(acceptedItems / moderatedItems * 100) : 0;
  const resolvedReports = snapshot.reports.filter(report => ["resolved", "dismissed", "closed"].includes(report.status)).length;
  const reportResolutionRate = snapshot.reports.length ? Math.round(resolvedReports / snapshot.reports.length * 100) : 0;
  const flaggedProfiles = snapshot.profiles.filter(profile => ["warned", "suspended", "banned", "reviewing"].includes(String(profile.moderation_status || "").toLowerCase())).length;
  const stalePendingItems = snapshot.items.filter(item => item.accepted == null && item.status !== "deleted" && new Date(item.created_at).getTime() < dayAgo).length;
  const recentReports = [...snapshot.reports].sort((a, b) => compareValues(b.created_at, a.created_at)).slice(0, 5);
  const recentItems = [...snapshot.items].sort((a, b) => compareValues(b.created_at, a.created_at)).slice(0, 5);
  const recentUsers = [...snapshot.profiles].sort((a, b) => compareValues(b.created_at, a.created_at)).slice(0, 5);
  return <Stack gap="sm">
      <Flex direction={{
      base: "column",
      md: "row"
    }} gap="sm" justify={"space-between"}>
        <Box>
          <Text size="sm" fw="700" c="dimmed">
            {t("admin.overview.eyebrow")}
          </Text>
          <Title order={4}>{t("admin.overview.title")}</Title>
          <Text size="sm" c="dimmed">{t("admin.overview.text")}</Text>
        </Box>
        <Button variant="outline" onClick={loadSnapshot} leftSection={<RefreshCw size={16} />}>
          {t("admin.actions.refresh")}
        </Button>
      </Flex>

      {error ? <Badge color="red">{error}</Badge> : null}

      <SimpleGrid cols={{
      base: 1,
      lg: 2
    }}>
        <SummaryCard title={t("admin.overview.cards.newItems.title")} value={newItems} hint={t("admin.overview.cards.newItems.hint")} icon={GalleryHorizontal} />
        <SummaryCard title={t("admin.overview.cards.pendingItems.title")} value={pendingItems} hint={t("admin.overview.cards.pendingItems.hint")} icon={ShieldAlert} tone="warning" />
        <SummaryCard title={t("admin.overview.cards.openReports.title")} value={openReports} hint={t("admin.overview.cards.openReports.hint", {
        count: overdueReports
      })} icon={AlertTriangle} tone="error" />
        <SummaryCard title={t("admin.overview.cards.pendingOffers.title")} value={pendingOffers} hint={t("admin.overview.cards.pendingOffers.hint")} icon={ClipboardList} tone="secondary" />
        <SummaryCard title={t("admin.overview.cards.rejectedItems.title")} value={rejectedItems} hint={t("admin.overview.cards.rejectedItems.hint")} icon={Ban} tone="error" />
        <SummaryCard title={t("admin.overview.cards.newUsers.title")} value={newUsers} hint={t("admin.overview.cards.newUsers.hint")} icon={User} tone="success" />
        <SummaryCard title={t("admin.overview.cards.activeMatches.title")} value={activeMatches} hint={t("admin.overview.cards.activeMatches.hint")} icon={MessageSquare} tone="primary" />
        <SummaryCard title={t("admin.overview.cards.adminAccounts.title")} value={snapshot.profiles.filter(profile => profile.is_admin).length} hint={t("admin.overview.cards.adminAccounts.hint", {
        count: snapshot.profiles.length
      })} icon={ShieldCheck} tone="success" />
      </SimpleGrid>

      <SimpleGrid cols={{
      base: 1,
      lg: 2
    }}>
        <Paper withBorder p="lg">
          <Flex direction={{
          base: "column",
          md: "row"
        }} gap="sm" justify={"space-between"}>
            <Box>
              <Title order={4}>{t("admin.overview.priority.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("admin.overview.priority.text")}
              </Text>
            </Box>
          </Flex>
          <SimpleGrid cols={{
          base: 1,
          lg: 2
        }}>
            <OverviewMetricRow label={t("admin.overview.priority.pendingReview")} value={pendingItems} helper={t("admin.overview.priority.pendingReviewHint", {
            count: stalePendingItems
          })} progress={snapshot.items.length ? pendingItems / snapshot.items.length * 100 : 0} tone="warning" />
            <OverviewMetricRow label={t("admin.overview.priority.openReports")} value={openReports} helper={t("admin.overview.priority.openReportsHint", {
            count: overdueReports
          })} progress={snapshot.reports.length ? openReports / snapshot.reports.length * 100 : 0} tone="error" />
            <OverviewMetricRow label={t("admin.overview.priority.pendingOffers")} value={pendingOffers} helper={t("admin.overview.priority.pendingOffersHint")} progress={snapshot.offers.length ? pendingOffers / snapshot.offers.length * 100 : 0} tone="secondary" />
            <OverviewMetricRow label={t("admin.overview.priority.flaggedProfiles")} value={flaggedProfiles} helper={t("admin.overview.priority.flaggedProfilesHint")} progress={snapshot.profiles.length ? flaggedProfiles / snapshot.profiles.length * 100 : 0} tone="primary" />
          </SimpleGrid>
        </Paper>

        <Paper withBorder p="lg">
          <Stack gap="sm">
            <Box>
              <Title order={4}>{t("admin.overview.health.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("admin.overview.health.text")}
              </Text>
            </Box>
            <OverviewMetricRow label={t("admin.overview.health.acceptanceRate")} value={`${acceptanceRate}%`} helper={t("admin.overview.health.acceptanceRateHint", {
            count: moderatedItems
          })} progress={acceptanceRate} tone="success" />
            <OverviewMetricRow label={t("admin.overview.health.reportResolution")} value={`${reportResolutionRate}%`} helper={t("admin.overview.health.reportResolutionHint", {
            count: resolvedReports
          })} progress={reportResolutionRate} tone="primary" />
          </Stack>
        </Paper>
      </SimpleGrid>

      <SimpleGrid cols={{
      base: 1,
      lg: 2
    }}>
        <Paper withBorder p="lg">
          <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
            <Box>
              <Title order={4}>{t("admin.overview.recentReports.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("admin.overview.recentReports.text")}
              </Text>
            </Box>
            <Button size="sm" onClick={() => onOpenResource("reports")}>
              {t("admin.overview.recentReports.cta")}
            </Button>
          </Flex>
          <Stack gap="sm">
            {loading ? <Text size="sm" c="dimmed">{t("admin.messages.loading")}</Text> : null}
            {!loading && recentReports.map(report => <Paper key={report.id} withBorder p="lg">
                  <Flex direction="row" gap="sm" justify={"space-between"}>
                    <Box>
                      <Text size="sm" fw="700">{report.reason ? getOptionLabel(t, report.reason) : t("admin.messages.unknownReason")}</Text>
                      <Text size="sm" c="dimmed">
                        {report.details || t("admin.messages.noDetails")}
                      </Text>
                    </Box>
                    <Stack gap="sm" align={"flex-end"}>
                      <StatusChip value={report.status} />
                      <Text size="xs" c="dimmed">
                        {formatDateTimeValue(report.created_at)}
                      </Text>
                    </Stack>
                  </Flex>
                </Paper>)}
          </Stack>
        </Paper>

        <Paper withBorder p="lg">
          <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
            <Box>
              <Title order={4}>{t("admin.overview.recentItems.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("admin.overview.recentItems.text")}
              </Text>
            </Box>
            <Button size="sm" onClick={() => onOpenResource("items")}>
              {t("admin.overview.recentItems.cta")}
            </Button>
          </Flex>
          <Stack gap="sm">
            {loading ? <Text size="sm" c="dimmed">{t("admin.messages.loading")}</Text> : null}
            {!loading && recentItems.map(item => <Paper key={item.id} withBorder p="lg">
                  <Flex direction="row" gap="sm" justify={"space-between"}>
                    <Box>
                      <Text size="sm" fw="700">{item.title || item.id}</Text>
                      <Text size="xs" c="dimmed">
                        {formatDateTimeValue(item.created_at)}
                      </Text>
                    </Box>
                    <Stack gap="sm" align={"flex-end"}>
                      <StatusChip value={item.accepted == null ? "pending" : item.accepted ? "accepted" : "rejected"} />
                      <Badge size="sm">{getOptionLabel(t, item.status || "unknown")}</Badge>
                    </Stack>
                  </Flex>
                </Paper>)}
          </Stack>
        </Paper>

        <Paper withBorder p="lg">
          <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
            <Box>
              <Title order={4}>{t("admin.overview.recentUsers.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("admin.overview.recentUsers.text")}
              </Text>
            </Box>
            <Button size="sm" onClick={() => onOpenResource("profiles")}>
              {t("admin.overview.recentUsers.cta")}
            </Button>
          </Flex>
          <Stack gap="sm">
            {loading ? <Text size="sm" c="dimmed">{t("admin.messages.loading")}</Text> : null}
            {!loading && recentUsers.map(profile => <Paper key={profile.id} withBorder p="lg">
                  <Flex direction="row" gap="sm" justify={"space-between"}>
                    <Box>
                      <Text size="sm" fw="700">
                        {profile.full_name || profile.username || profile.id}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {formatDateTimeValue(profile.created_at)}
                      </Text>
                    </Box>
                    <Stack gap="sm" align={"flex-end"}>
                      <Badge size="sm">{profile.is_admin ? t("admin.overview.recentUsers.adminRole") : t("admin.overview.recentUsers.userRole")}</Badge>
                      {profile.moderation_status ? <StatusChip value={profile.moderation_status} /> : null}
                    </Stack>
                  </Flex>
                </Paper>)}
          </Stack>
        </Paper>
      </SimpleGrid>
    </Stack>;
}
function AdminResourcePanel({
  resource,
  supabase,
  moderatorId
}) {
  const {
    t
  } = useTranslation();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewRecord, setViewRecord] = useState(null);
  const [linkedViewState, setLinkedViewState] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [passwordResetRecord, setPasswordResetRecord] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [conversationOpen, setConversationOpen] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [conversationError, setConversationError] = useState("");
  const [conversationState, setConversationState] = useState({
    title: "",
    subtitle: "",
    messages: []
  });
  const resourceLabel = getResourceLabel(t, resource);
  const visibleColumns = useMemo(() => getColumnList(resource, rows), [resource, rows]);
  const gridLocaleText = useMemo(() => getGridLocaleText(t), [t]);
  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let query = supabase.from(resource.table).select("*");
      if (resource.table === "items") {
        query = query.neq("status", "deleted");
      }
      const {
        data,
        error: queryError
      } = await query;
      if (queryError) {
        throw queryError;
      }
      let nextRows = data || [];
      if (resource.table === "items" && nextRows.length > 0) {
        const itemIds = nextRows.map(row => row.id).filter(Boolean);
        const {
          data: imageRows,
          error: imageError
        } = await supabase.from("item_images").select("item_id, image_url, sort_order, is_main").in("item_id", itemIds).order("is_main", {
          ascending: false
        }).order("sort_order", {
          ascending: true
        });
        if (imageError) {
          throw imageError;
        }
        const imagesByItemId = groupRowsBy(imageRows || [], "item_id");
        nextRows = nextRows.map(row => ({
          ...row,
          item_images_preview: imagesByItemId[row.id] || []
        }));
      }
      nextRows = await enrichAdminRows(resource, nextRows, supabase);
      setRows(nextRows);
    } catch (loadError) {
      setRows([]);
      setError(loadError.message || t("admin.messages.loadError", {
        resource: resourceLabel
      }));
    } finally {
      setLoading(false);
    }
  }, [resource, resourceLabel, supabase, t]);
  useEffect(() => {
    queueMicrotask(() => {
      void loadRows();
    });
  }, [loadRows]);
  const handleOpenLinkedRecord = useCallback(async (table, recordId) => {
    const linkedResource = adminResourceMap[table];
    if (!linkedResource || !recordId) {
      return;
    }
    setError("");
    try {
      let query = supabase.from(linkedResource.table).select("*").eq(linkedResource.primaryKey, recordId);
      if (linkedResource.table === "items") {
        query = query.neq("status", "deleted");
      }
      const {
        data,
        error: linkedError
      } = await query.maybeSingle();
      if (linkedError) {
        throw linkedError;
      }
      if (!data) {
        return;
      }
      let nextRow = data;
      if (linkedResource.table === "items") {
        const {
          data: imageRows,
          error: imageError
        } = await supabase.from("item_images").select("item_id, image_url, sort_order, is_main").eq("item_id", data.id).order("is_main", {
          ascending: false
        }).order("sort_order", {
          ascending: true
        });
        if (imageError) {
          throw imageError;
        }
        nextRow = {
          ...nextRow,
          item_images_preview: imageRows || []
        };
      }
      const [enrichedRow] = await enrichAdminRows(linkedResource, [nextRow], supabase);
      setLinkedViewState({
        resource: linkedResource,
        record: enrichedRow || nextRow
      });
    } catch (linkedViewError) {
      setError(linkedViewError.message || t("admin.messages.loadError", {
        resource: getResourceLabel(t, linkedResource)
      }));
    }
  }, [supabase, t]);
  async function handleCreate(payload, formState) {
    setBusy(true);
    setError("");
    try {
      const normalizedPayload = await normalizePayload(resource, payload, formState, supabase, t);
      const nextPayload = resource.table === "profiles" && normalizedPayload.moderation_status ? {
        ...normalizedPayload,
        moderated_at: new Date().toISOString(),
        moderated_by: moderatorId || null
      } : resource.table === "items" && (normalizedPayload.accepted != null || normalizedPayload.status) ? {
        ...normalizedPayload,
        admin_moderated_by: moderatorId || null
      } : normalizedPayload;
      const {
        data: insertedRows,
        error: insertError
      } = await supabase.from(resource.table).insert(nextPayload).select(resource.primaryKey);
      if (insertError) {
        throw insertError;
      }
      ensureMutationTouchedRows(insertedRows, `Creating ${resourceLabel}`);
      setIsCreating(false);
      await loadRows();
    } catch (createError) {
      setError(createError.message || t("admin.messages.createError", {
        resource: resourceLabel
      }));
      throw createError;
    } finally {
      setBusy(false);
    }
  }
  async function handleUpdate(payload, formState) {
    setBusy(true);
    setError("");
    try {
      const normalizedPayload = await normalizePayload(resource, payload, formState, supabase, t);
      const basePayload = resource.table === "profiles" && normalizedPayload.moderation_status ? {
        ...normalizedPayload,
        moderated_at: new Date().toISOString(),
        moderated_by: moderatorId || null
      } : resource.table === "items" && (normalizedPayload.accepted != null || normalizedPayload.status) ? {
        ...normalizedPayload,
        admin_moderated_at: new Date().toISOString(),
        admin_moderated_by: moderatorId || null
      } : normalizedPayload;
      const nextPayload = prunePayloadToExistingColumns(editingRecord, basePayload);
      const {
        data: updatedRows,
        error: updateError
      } = await supabase.from(resource.table).update(nextPayload).eq(resource.primaryKey, editingRecord[resource.primaryKey]).select(resource.primaryKey);
      if (updateError) {
        throw updateError;
      }
      ensureMutationTouchedRows(updatedRows, `Updating ${resourceLabel}`);
      setEditingRecord(null);
      await loadRows();
    } catch (updateError) {
      setError(updateError.message || t("admin.messages.updateError", {
        resource: resourceLabel
      }));
      throw updateError;
    } finally {
      setBusy(false);
    }
  }
  const handleDelete = useCallback(async record => {
    if (isAuditOnlyResource(resource)) {
      setError(t("admin.messages.auditDeleteDisabled"));
      return;
    }
    if (!window.confirm(t("admin.messages.deleteConfirm", {
      resource: resourceLabel,
      id: record[resource.primaryKey]
    }))) {
      return;
    }
    setBusy(true);
    try {
      if (resource.table === "items") {
        const softDeletePayload = prunePayloadToExistingColumns(record, {
          status: "deleted",
          accepted: false
        });
        const {
          data: updatedRows,
          error: deleteError
        } = await supabase.from(resource.table).update(softDeletePayload).eq(resource.primaryKey, record[resource.primaryKey]).select(resource.primaryKey);
        if (deleteError) {
          throw deleteError;
        }
        ensureMutationTouchedRows(updatedRows, `Deleting ${resourceLabel}`);
      } else {
        const {
          data: deletedRows,
          error: deleteError
        } = await supabase.from(resource.table).delete().eq(resource.primaryKey, record[resource.primaryKey]).select(resource.primaryKey);
        if (deleteError) {
          throw deleteError;
        }
        ensureMutationTouchedRows(deletedRows, `Deleting ${resourceLabel}`);
      }
      await loadRows();
    } catch (deleteError) {
      setError(deleteError.message || t("admin.messages.deleteError", {
        resource: resourceLabel
      }));
    } finally {
      setBusy(false);
    }
  }, [loadRows, resource, resourceLabel, supabase, t]);
  async function handlePasswordReset(nextPassword) {
    if (!passwordResetRecord?.id) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const {
        error: resetError
      } = await supabase.functions.invoke("admin-reset-password", {
        body: {
          userId: passwordResetRecord.id,
          password: nextPassword
        }
      });
      if (resetError) {
        throw resetError;
      }
      window.alert(t("admin.messages.passwordResetSuccess"));
      setPasswordResetRecord(null);
    } finally {
      setBusy(false);
    }
  }
  async function handleBroadcastNotification(payload) {
    setBusy(true);
    setError("");
    try {
      const {
        data,
        error: invokeError
      } = await supabase.functions.invoke("admin-broadcast-notification", {
        body: payload
      });
      if (invokeError) {
        throw invokeError;
      }
      if (data?.error) {
        throw new Error(data.error);
      }
      window.alert(t("admin.messages.broadcastSuccess", {
        users: data?.usersQueued ?? 0,
        sent: data?.pushSent ?? 0,
        tokens: data?.tokensTargeted ?? 0
      }));
      setBroadcastOpen(false);
      await loadRows();
    } catch (broadcastError) {
      setError(broadcastError.message || t("admin.messages.broadcastError"));
      throw broadcastError;
    } finally {
      setBusy(false);
    }
  }
  const handleOpenConversation = useCallback(async row => {
    setConversationOpen(true);
    setConversationLoading(true);
    setConversationError("");
    try {
      const nextConversation = await loadConversation(resource, row, supabase);
      setConversationState(nextConversation);
    } catch (loadError) {
      setConversationState({
        title: "",
        subtitle: "",
        messages: []
      });
      setConversationError(loadError.message || t("admin.conversation.loadError"));
    } finally {
      setConversationLoading(false);
    }
  }, [resource, supabase, t]);
  const columns = useMemo(() => {
    const baseColumns = visibleColumns.map(column => ({
      field: column,
      headerName: getFieldLabel(t, resource, column),
      minWidth: ["message", "description", "conversation_thread", "resolution_notes", "admin_moderation_notes", "admin_review_notes", "details"].includes(column) ? 240 : ["owner_profile_preview", "interested_profile_preview", "matched_item_preview"].includes(column) ? 280 : 160,
      flex: ["message", "description", "conversation_thread", "resolution_notes", "admin_moderation_notes", "admin_review_notes", "details"].includes(column) ? 1.5 : ["owner_profile_preview", "interested_profile_preview", "matched_item_preview"].includes(column) ? 1.35 : 1,
      sortable: true,
      filterable: true,
      valueGetter: (_value, row) => formatValue(resource, column, row),
      sortComparator: (left, right) => compareValues(left, right),
      renderCell: params => {
        if (resource.table === "matches" && ["owner_profile_preview", "interested_profile_preview", "matched_item_preview"].includes(column)) {
          const value = params.row[column];
          return <LinkedRecordCell value={value} onOpen={() => {
            if (value?.table && value?.id) {
              void handleOpenLinkedRecord(value.table, value.id);
            }
          }} />;
        }
        return <CellPreview resource={resource} column={column} row={params.row} />;
      }
    }));
    baseColumns.push({
      field: "__actions__",
      headerName: t("admin.panel.actionsHeader"),
      minWidth: 170,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: params => {
        const row = params.row;
        const isAuditTable = isAuditOnlyResource(resource);
        return <Flex direction="row" gap="sm">
            <Tooltip label={t("admin.actions.view")}>
              <ActionIcon size="sm" onClick={() => setViewRecord(row)}>
                <Eye size={16} />
              </ActionIcon>
            </Tooltip>
            {!isAuditTable ? <Tooltip label={t("admin.actions.edit")}>
                <ActionIcon size="sm" onClick={() => setEditingRecord(row)}>
                  <Pencil size={16} />
                </ActionIcon>
              </Tooltip> : null}
            {hasMessageThread(resource) ? <Tooltip label={t("admin.actions.messages")}>
                <ActionIcon size="sm" onClick={() => void handleOpenConversation(row)}>
                  <MessageCircleMore size={16} />
                </ActionIcon>
              </Tooltip> : null}
            {resource.table === "profiles" ? <Tooltip label={t("admin.actions.resetPassword")}>
                <ActionIcon size="sm" onClick={() => setPasswordResetRecord(row)}>
                  <KeyRound size={16} />
                </ActionIcon>
              </Tooltip> : null}
            {!isAuditTable ? <Tooltip label={t("admin.actions.delete")}>
                <ActionIcon size="sm" color="red" disabled={busy} onClick={() => void handleDelete(row)}>
                  <Trash2 size={16} />
                </ActionIcon>
              </Tooltip> : null}
          </Flex>;
      }
    });
    return baseColumns;
  }, [busy, handleDelete, handleOpenConversation, handleOpenLinkedRecord, resource, t, visibleColumns]);
  return <Stack gap="sm">
      <Paper withBorder p="lg">
        <Flex direction={{
        base: "column",
        lg: "row"
      }} gap="sm" justify={"space-between"}>
          <Box>
            <Text size="sm" fw="700" c="dimmed">
              {resource.table}
            </Text>
            <Title order={4}>{resourceLabel}</Title>
            <Text size="sm" c="dimmed">
              {t("admin.panel.meta")}
            </Text>
          </Box>
          <Flex direction={{
          base: "column",
          sm: "row"
        }} gap="sm">
            <Button variant="outline" onClick={() => downloadCsv(`${resource.table}.csv`, rows)} leftSection={<DownloadIcon />}>
              {t("admin.actions.exportCsv")}
            </Button>
            <Button variant="outline" onClick={() => void loadRows()} leftSection={<RefreshCw size={16} />}>
              {t("admin.actions.refresh")}
            </Button>
            {resource.table === "notifications" ? <Button variant="outline" color="teal" onClick={() => setBroadcastOpen(true)} leftSection={<Bell size={16} />}>
                {t("admin.actions.sendBroadcast")}
              </Button> : null}
            {!isAuditOnlyResource(resource) ? <Button variant="filled" onClick={() => setIsCreating(true)} leftSection={<Plus size={16} />}>
                {t("admin.actions.add")}
              </Button> : null}
          </Flex>
        </Flex>
      </Paper>

      {error ? <Badge color="red">{error}</Badge> : null}

      <Paper withBorder p="lg">
        <Box>
          <ResourceTable rows={rows} columns={columns} loading={loading} getRowId={(row, index) => getRowId(resource, row, index)} initialState={{
          pagination: {
            paginationModel: {
              pageSize: 25,
              page: 0
            }
          },
          sorting: {
            sortModel: resource.defaultSort?.column ? [{
              field: resource.defaultSort.column,
              sort: resource.defaultSort.ascending ? "asc" : "desc"
            }] : []
          }
        }} localeText={gridLocaleText} />
        </Box>
      </Paper>

      {isCreating ? <ResourceFormDrawer key={`${resource.table}-create`} open={isCreating} resource={resource} mode="create" onClose={() => setIsCreating(false)} onSubmit={handleCreate} busy={busy} supabase={supabase} /> : null}

      {editingRecord ? <ResourceFormDrawer key={`${resource.table}-edit-${getRowId(resource, editingRecord)}`} open={Boolean(editingRecord)} resource={resource} mode="edit" record={editingRecord} onClose={() => setEditingRecord(null)} onSubmit={handleUpdate} busy={busy} supabase={supabase} /> : null}

      {viewRecord ? <ResourceFormDrawer key={`${resource.table}-view-${getRowId(resource, viewRecord)}`} open={Boolean(viewRecord)} resource={resource} mode="view" record={viewRecord} onClose={() => setViewRecord(null)} onSubmit={async () => {}} busy={false} supabase={supabase} /> : null}

      {linkedViewState ? <ResourceFormDrawer key={`${linkedViewState.resource.table}-linked-view-${getRowId(linkedViewState.resource, linkedViewState.record)}`} open={Boolean(linkedViewState)} resource={linkedViewState.resource} mode="view" record={linkedViewState.record} onClose={() => setLinkedViewState(null)} onSubmit={async () => {}} busy={false} supabase={supabase} /> : null}

      {broadcastOpen ? <BroadcastNotificationDrawer open={broadcastOpen} onClose={() => setBroadcastOpen(false)} onSubmit={handleBroadcastNotification} busy={busy} /> : null}

      {passwordResetRecord ? <PasswordResetDrawer key={`password-reset-${passwordResetRecord.id}`} open={Boolean(passwordResetRecord)} record={passwordResetRecord} onClose={() => setPasswordResetRecord(null)} onSubmit={handlePasswordReset} busy={busy} /> : null}

      {conversationOpen ? <ConversationDrawer open={conversationOpen} title={conversationState.title} subtitle={conversationState.subtitle} messages={conversationState.messages} loading={conversationLoading} error={conversationError} onClose={() => {
      setConversationOpen(false);
      setConversationError("");
      setConversationState({
        title: "",
        subtitle: "",
        messages: []
      });
    }} /> : null}
    </Stack>;
}
function DownloadIcon() {
  return <Columns3 size={16} />;
}
function BroadcastNotificationDrawer({
  open,
  onClose,
  onSubmit,
  busy
}) {
  const {
    t
  } = useTranslation();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState("broadcast");
  const [data, setData] = useState("{}");
  const [error, setError] = useState("");
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!title.trim() || !body.trim()) {
      setError(t("admin.messages.broadcastRequired"));
      return;
    }
    try {
      const parsedData = data.trim() ? JSON.parse(data) : {};
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
        type: type.trim() || "broadcast",
        data: parsedData && typeof parsedData === "object" ? parsedData : {}
      });
    } catch (submitError) {
      setError(submitError.message || t("admin.messages.broadcastError"));
    }
  }
  return <PanelDrawer open={open} title={t("admin.drawer.broadcastTitle")} subtitle={t("admin.drawer.broadcastSubtitle")} onClose={onClose}>
      <Stack component="form" onSubmit={handleSubmit} gap="sm">
        {error ? <Badge color="red">{error}</Badge> : null}
        <TextInput size="sm" label={t("admin.fields.title")} value={title} onChange={event => setTitle(event.target.value)} />
        <Textarea size="sm" label={t("admin.fields.body")} minRows={4} value={body} onChange={event => setBody(event.target.value)} />
        <TextInput size="sm" label={t("admin.fields.type")} value={type} onChange={event => setType(event.target.value)} />
        <Textarea size="sm" label={t("admin.fields.data")} minRows={5} value={data} onChange={event => setData(event.target.value)} description={t("admin.messages.broadcastDataHelp")} />
        <Flex direction="row" gap="sm" justify={"flex-end"}>
          <Button variant="outline" onClick={onClose}>
            {t("admin.actions.cancel")}
          </Button>
          <Button variant="filled" type="submit" disabled={busy}>
            {busy ? t("admin.actions.sending") : t("admin.actions.sendBroadcast")}
          </Button>
        </Flex>
      </Stack>
    </PanelDrawer>;
}
export default function AdminDashboard() {
  const {
    t,
    i18n
  } = useTranslation();
  const {
    profile,
    signOut,
    supabase
  } = useAdminAuth();
  const [activeView, setActiveView] = useState(OVERVIEW_VIEW);
  const [signOutError, setSignOutError] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 74.99em)");
  const isRtl = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  useEffect(() => {
    document.title = `${t("admin.dashboard.pageTitle", {
      defaultValue: "Admin Dashboard"
    })} | SawaSwap`;
  }, [t]);
  const activeResource = adminResources.find(resource => resource.table === activeView) || adminResources[0];
  const navContent = <Stack gap="sm">
      <Paper withBorder p="lg">
        <Stack gap="sm">
          <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
            <Box>
              <ShieldCheck size={20} />
            </Box>
            <Box>
              <Text size="sm" fw="700" fw={700} lh={1.2}>
                {t("admin.dashboard.brand")}
              </Text>
              <Text size="sm" c="dimmed">
                {profile?.full_name || profile?.username || profile?.id || t("admin.messages.unknownUser")}
              </Text>
            </Box>
          </Flex>
          <Box>
            <Flex direction="row" wrap="wrap" gap="sm" justify={isRtl ? "flex-end" : "flex-start"}>
              <Badge size="sm" leftSection={<ShieldCheck size={14} />}>{t("admin.dashboard.badge")}</Badge>
            </Flex>
            <Text size="sm" c="dimmed">
              {t("admin.dashboard.text")}
            </Text>
          </Box>
        </Stack>
      </Paper>

      <Paper withBorder p="lg">
        {isMobile ? <Flex direction="row" gap="sm" align={"center"} justify={"space-between"}>
            <Text size="sm" fw="700" c="dimmed">
              {t("admin.nav.title")}
            </Text>
            <ActionIcon onClick={() => setNavOpen(false)} aria-label={t("admin.nav.closeMenu")}>
              <X size={18} />
            </ActionIcon>
          </Flex> : null}
        <Stack>
          <Text size="sm" fw="700" c="dimmed">
            {t("admin.nav.title")}
          </Text>
          <Paper onClick={() => {
          setActiveView(OVERVIEW_VIEW);
          setNavOpen(false);
        }} component="button" p="sm" withBorder={activeView === OVERVIEW_VIEW}>
            <Box>
              <BarChart3 size={16} />
            </Box>
            <NavLink component="span" label={t("admin.nav.dashboard")} description={t("admin.nav.dashboardMeta")} />
          </Paper>

          {adminResources.map(resource => {
          const Icon = getTableIcon(resource);
          return <Paper key={resource.table} onClick={() => {
            setActiveView(resource.table);
            setNavOpen(false);
          }} component="button" p="sm" withBorder={resource.table === activeView}>
                <Box>
                  <Icon size={16} />
                </Box>
                <NavLink component="span" label={getResourceLabel(t, resource)} />
              </Paper>;
        })}
        </Stack>
      </Paper>

      {signOutError ? <Badge color="red">{signOutError}</Badge> : null}

      <Button variant="outline" color="gray" onClick={async () => {
      setSignOutError("");
      try {
        await signOut();
      } catch (error) {
        setSignOutError(error.message || t("admin.messages.signOutError"));
      }
    }} leftSection={<LogOut size={16} />}>
        {t("admin.actions.signOut")}
      </Button>
    </Stack>;
  return <>
      
      <Box>
        <Box>
          <Box style={{
          display: "grid",
          gap: 24,
          gridTemplateColumns: isMobile ? "minmax(0,1fr)" : "280px minmax(0,1fr)"
        }}>
            {!isMobile ? <Box>
                {navContent}
              </Box> : null}

            <Stack gap="sm">
              <Paper withBorder p="lg">
                <Flex direction={{
                base: "column",
                md: "row"
              }} gap="sm" justify={"space-between"}>
                  <Box>
                    <Text size="sm" fw="700">
                      {t("admin.dashboard.heroEyebrow")}
                    </Text>
                    <Title order={3}>
                      {t("admin.dashboard.heroTitle")}
                    </Title>
                    <Text size="sm">
                      {t("admin.dashboard.heroText")}
                    </Text>
                  </Box>

                  <Flex direction="row" gap="sm" align={"flex-start"}>
                    {isMobile ? <ActionIcon onClick={() => setNavOpen(true)} aria-label={t("admin.nav.openMenu")}>
                        <Menu size={18} />
                      </ActionIcon> : null}
                    <Indicator color="teal" label={activeView === OVERVIEW_VIEW ? t("admin.dashboard.liveBadge") : t("admin.dashboard.tableBadge")}>
                      <Badge>{activeView === OVERVIEW_VIEW ? t("admin.nav.dashboard") : getResourceLabel(t, activeResource) || t("admin.dashboard.tableFallback")}</Badge>
                    </Indicator>
                  </Flex>
                </Flex>
              </Paper>

              {activeView === OVERVIEW_VIEW ? <OverviewPanel supabase={supabase} onOpenResource={setActiveView} /> : <AdminResourcePanel key={activeResource.table} resource={activeResource} supabase={supabase} moderatorId={profile?.id} />}
            </Stack>
          </Box>
        </Box>

        <Drawer onClose={() => setNavOpen(false)} opened={navOpen} position={isRtl ? "right" : "left"} size="lg">
          {navContent}
        </Drawer>
      </Box>
    </>;
}
