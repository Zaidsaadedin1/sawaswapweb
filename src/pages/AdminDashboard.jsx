import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "@mantine/form";
import { ActionIcon, Alert, Avatar, Badge, Box, Button, Card, Drawer, Flex, Grid, Group, Image as PreviewImage, Indicator, Menu as MantineMenu, Modal, NativeSelect, Paper, Progress, SimpleGrid, Stack, Text, Textarea, TextInput, Title, Tooltip } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import ResourceTable from "../admin/ResourceTable";
import { AlertTriangle, Ban, BarChart3, Bell, Bookmark, ClipboardList, Download, Eye, Filter, GalleryHorizontal, Heart, Image, KeyRound, LayoutGrid, LogOut, Menu, MessageCircleMore, MessageSquare, MoreHorizontal, Pencil, Plus, RefreshCw, ScanSearch, ScrollText, Send, ShieldAlert, ShieldCheck, SlidersHorizontal, Tag, Trash2, X, User, UserRound, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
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
      if (row.accepted == null && row.status !== "deleted") {
        return "pending";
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
function isMissingColumnError(error, column) {
  const message = `${error?.message || ""} ${error?.details || ""}`;
  return error?.code === "42703" && message.includes(column);
}
function getColumnList(resource) {
  return resource.listFields || Object.keys(resource.fields).filter(field => !resource.fields[field].virtual);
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
async function enrichDirectoryRows(resource, rows, supabase) {
  const profileIds = uniqueValues(rows.flatMap(row => [row.user_id, row.blocker_id, row.blocked_user_id, row.reporter_id, row.reported_user_id, row.requester_id, row.owner_id, row.moderator_id]));
  const itemIds = uniqueValues(rows.flatMap(row => [row.item_id, row.requested_item_id, row.offered_item_id]));
  const [profilesById, itemsResult] = await Promise.all([
    loadProfilesMap(supabase, profileIds),
    itemIds.length ? supabase.from("items").select("id, title, owner_id").in("id", itemIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (itemsResult.error) throw itemsResult.error;
  const itemsById = Object.fromEntries((itemsResult.data || []).map(item => [item.id, item]));
  const profileName = id => getProfileName(profilesById[id], id);
  const itemTitle = id => itemsById[id]?.title || id || "";
  return rows.map(row => ({
    ...row,
    ...(resource.table === "blocked_users" ? { blocker_name: profileName(row.blocker_id), blocked_user_name: profileName(row.blocked_user_id) } : {}),
    ...(resource.table === "favorites" ? { user_name: profileName(row.user_id), item_title: itemTitle(row.item_id) } : {}),
    ...(resource.table === "item_images" ? { item_title: itemTitle(row.item_id) } : {}),
    ...(resource.table === "notifications" || resource.table === "terms_acceptance" || resource.table === "user_push_tokens" ? { user_name: profileName(row.user_id) } : {}),
    ...(resource.table === "reports" ? {
      reporter_name: profileName(row.reporter_id),
      reported_user_name: profileName(row.reported_user_id),
      item_title: itemTitle(row.item_id),
    } : {}),
    ...(resource.table === "trade_offers" ? {
      requester_name: profileName(row.requester_id),
      owner_name: profileName(row.owner_id),
      requested_item_title: itemTitle(row.requested_item_id),
      offered_item_title: itemTitle(row.offered_item_id),
    } : {}),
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
    case "blocked_users":
    case "favorites":
    case "item_images":
    case "notifications":
    case "reports":
    case "terms_acceptance":
    case "trade_offers":
    case "user_push_tokens":
      return enrichDirectoryRows(resource, rows, supabase);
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
    return !Array.isArray(resource.viewFields) || resource.viewFields.includes(fieldName);
  }
  if (mode === "create" && fieldConfig.hideInCreate) {
    return false;
  }
  if (mode === "edit" && fieldConfig.hideInEdit) {
    return false;
  }
  const allowedFields = mode === "edit" ? resource.editFields : resource.createFields;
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
    defaultValue: t(`admin.fields.${fieldName}`, {
      defaultValue: fieldName.replaceAll("_", " ")
    })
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
function getGridLocaleText(t, resource) {
  return {
    toolbarColumns: t("admin.grid.toolbarColumns"),
    toolbarFilters: t("admin.grid.toolbarFilters"),
    toolbarDensity: t("admin.grid.toolbarDensity"),
    toolbarExport: t("admin.grid.toolbarExport"),
    toolbarQuickFilterPlaceholder: t("admin.grid.toolbarQuickFilterPlaceholder"),
    toolbarQuickFilterLabel: t("admin.grid.toolbarQuickFilterLabel"),
    searchIn: t("admin.grid.searchIn"),
    filterBy: t("admin.grid.filterBy"),
    allStatuses: t("admin.grid.allStatuses"),
    sortBy: t("admin.grid.sortBy"),
    pagination: t("admin.grid.pagination"),
    loading: t("admin.messages.loading"),
    resultCount: ({ from, to, total }) => t("admin.panel.results", { from, to, total }),
    fieldLabels: Object.fromEntries(resource.searchFields.map(field => [field, getFieldLabel(t, resource, field)])),
    optionLabels: Object.fromEntries((resource.quickFilters || []).flatMap(filter => filter.options.map(option => [option, getOptionLabel(t, option)]))),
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
function buildCsv(rows, columns) {
  if (rows.length === 0 || columns.length === 0) {
    return "";
  }
  const headers = columns.map(column => column.headerName);
  const escapeCell = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const cellValue = (column, row) => {
    const value = row[column.field];
    if (value && typeof value === "object" && !Array.isArray(value)) return value.label || "";
    return column.valueGetter ? column.valueGetter(value, row) : formatValue({ fields: {} }, column.field, row);
  };
  return [headers.map(escapeCell).join(","), ...rows.map(row => columns.map(column => escapeCell(cellValue(column, row))).join(","))].join("\n");
}
function downloadCsv(filename, rows, columns) {
  const csv = buildCsv(rows, columns);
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
  if (resource.table !== "trade_offers" || !payload.admin_review_status) return payload;
  return { ...payload, admin_reviewed_at: new Date().toISOString() };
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
    success: "teal",
    warning: "yellow",
    error: "red",
    default: "gray"
  };
  return <Badge size="sm" color={colorMap[tone]} variant="light" fw={700}>{getOptionLabel(t, value)}</Badge>;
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
  if (typeof value === "string" && ["status", "moderation_status", "admin_review_status", "reason"].includes(column)) {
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
  const { t } = useTranslation();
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
      <Tooltip label={t("admin.actions.openRelated")}>
        <ActionIcon size="sm" onClick={onOpen} aria-label={t("admin.actions.openRelated")}>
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
  form,
  readOnly,
  required
}) {
  const {
    t
  } = useTranslation();
  const label = getFieldLabel(t, resource, fieldName);
  const options = fieldConfig.options || (fieldName === "review_reason_code" ? ITEM_REVIEW_REASON_CODES : []);
  if (fieldConfig.type === "image-list") {
    const images = Array.isArray(value) ? value : [];
    return <Stack gap="xs"><Text size="sm" fw={500}>{label}</Text>{images.length ? <Flex gap="xs" wrap="wrap">{images.map((image, index) => <PreviewImage key={`${image.image_url}-${index}`} src={image.image_url} alt={t("admin.messages.imagePreviewAlt", { index: index + 1 })} w={88} h={88} fit="cover" radius="sm" />)}</Flex> : <Text size="sm" c="dimmed">{t("admin.messages.noImages")}</Text>}</Stack>;
  }
  if (fieldConfig.type === "linked-preview") {
    return value?.label ? <Group gap="sm"><Avatar src={value.imageUrl} alt={value.label}>{String(value.label).charAt(0)}</Avatar><Stack gap={0}><Text size="sm" fw={500}>{value.label}</Text>{value.secondary ? <Text size="xs" c="dimmed">{value.secondary}</Text> : null}</Stack></Group> : <Text size="sm" c="dimmed">{t("admin.messages.noRelatedRecord")}</Text>;
  }
  if (fieldConfig.type === "boolean") {
    return <NativeSelect label={label} value={value ? "true" : "false"} onChange={event => form.setFieldValue(fieldName, event.currentTarget.value === "true")} disabled={readOnly} data={["true", "false"].map(value => ({
      value,
      label: t("admin.options." + value)
    }))} />;
  }
  if (fieldConfig.type === "select") {
    return <NativeSelect label={label} value={value} onChange={event => form.setFieldValue(fieldName, event.currentTarget.value)} disabled={readOnly} required={required} data={[{
      value: "",
      label: t("admin.form.select")
    }, ...options.map(option => ({
      value: typeof option === "string" ? option : option.value,
      label: typeof option === "string" ? getOptionLabel(t, option) : option.label
    }))]} />;
  }
  const multiline = fieldConfig.type === "textarea" || fieldConfig.type === "json";
  const Field = multiline ? Textarea : TextInput;
  return <Field key={form.key(fieldName)} {...form.getInputProps(fieldName)} size="sm" label={label} minRows={multiline ? fieldConfig.type === "json" ? 6 : 4 : undefined} type={multiline ? "text" : fieldConfig.type || "text"} required={required} step={fieldConfig.step} readOnly={readOnly} />;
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
  return <Drawer
    onClose={onClose}
    opened={open}
    position="bottom"
    size="100dvh"
    offset={0}
    radius={0}
    padding="lg"
    dir={isArabic ? "rtl" : "ltr"}
    title={<Stack gap={0}>
      {subtitle ? <Text size="xs" c="dimmed" fw={700}>{subtitle}</Text> : null}
      <Title order={4}>{title}</Title>
    </Stack>}
    closeButtonProps={{ "aria-label": t("admin.actions.close") }}
  >
      {children}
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
  const form = useForm({ mode: "uncontrolled", initialValues: formState, onValuesChange: setFormState });
  const [error, setError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);
  const resourceLabel = getResourceLabel(t, resource);
  const isViewMode = mode === "view";
  const originalFormState = useMemo(() => buildInitialForm(resource, record), [record, resource]);
  const hasUnsavedChanges = !isViewMode && JSON.stringify(formState) !== JSON.stringify(originalFormState);
  function requestClose() {
    if (busy) return;
    if (hasUnsavedChanges) setDiscardOpen(true);
    else onClose();
  }
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const values = form.getValues();
    try {
      const payload = {};
      Object.entries(resource.fields).forEach(([fieldName, fieldConfig]) => {
        if (isViewMode || !isFieldVisibleInMode(resource, fieldName, fieldConfig, values, mode) || fieldConfig.virtual) {
          return;
        }
        if (isFieldRequired(fieldConfig, values) && values[fieldName] === "") {
          throw new Error(t("admin.messages.requiredField", {
            field: getFieldLabel(t, resource, fieldName)
          }));
        }
        if (fieldConfig.type === "number" && values[fieldName] !== "" && !Number.isFinite(Number(values[fieldName]))) {
          throw new Error(t("admin.messages.invalidNumber", { field: getFieldLabel(t, resource, fieldName) }));
        }
        try {
          payload[fieldName] = parseInputValue(values[fieldName], fieldConfig.type);
        } catch (parseError) {
          if (fieldConfig.type === "json") {
            throw new Error(t("admin.form.invalidJson", { field: getFieldLabel(t, resource, fieldName) }), { cause: parseError });
          }
          throw parseError;
        }
      });
      await onSubmit(payload, values);
    } catch (submitError) {
      setError(submitError.message || t("admin.messages.saveError"));
    }
  }
  return <>
    <Modal opened={discardOpen} onClose={() => setDiscardOpen(false)} title={t("admin.form.unsavedTitle")} centered>
      <Stack>
        <Text>{t("admin.form.unsavedText")}</Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={() => setDiscardOpen(false)}>{t("admin.form.keepEditing")}</Button>
          <Button color="red" onClick={() => { setDiscardOpen(false); onClose(); }}>{t("admin.form.discardChanges")}</Button>
        </Group>
      </Stack>
    </Modal>
    <PanelDrawer open={open} title={mode === "create" ? t("admin.drawer.addTitle", {
    resource: resourceLabel
  }) : mode === "edit" ? t("admin.drawer.editTitle", {
    resource: resourceLabel
  }) : t("admin.drawer.viewTitle", {
    resource: resourceLabel
  })} subtitle={resourceLabel} onClose={requestClose}>
      <Stack component="form" onSubmit={handleSubmit} gap="md">
        {error ? <Text role="alert" c="red">{error}</Text> : null}

        {isViewMode ? <Paper withBorder p="md"><Text size="sm" c="dimmed">{resourceLabel}</Text><Title order={3}>{record?.title || record?.name_en || record?.username || record?.full_name || record?.terms_version || resourceLabel}</Title><Text size="sm" c="dimmed">{record?.status || record?.moderation_status || record?.admin_review_status || record?.created_at || ""}</Text></Paper> : null}
        <SimpleGrid cols={{
        base: 1,
        lg: 2
      }}>
          {Object.entries(resource.fields).map(([fieldName, fieldConfig]) => {
          if (!isFieldVisibleInMode(resource, fieldName, fieldConfig, formState, mode)) {
            return null;
          }
          return <Box key={fieldName}>
                <FormField resource={resource} fieldName={fieldName} fieldConfig={fieldConfig} form={form} value={formState[fieldName]} readOnly={fieldConfig.readOnly || isViewMode} required={isFieldRequired(fieldConfig, formState)} supabase={supabase} />
              </Box>;
        })}
        </SimpleGrid>

        {!isViewMode ? <Flex direction="row" gap="sm" justify={"flex-end"}>
            <Button variant="outline" onClick={requestClose}>
              {t("admin.actions.cancel")}
            </Button>
            <Button variant="filled" type="submit" disabled={busy}>
              {busy ? t("admin.actions.saving") : t("admin.actions.save")}
            </Button>
          </Flex> : null}
      </Stack>
    </PanelDrawer>
  </>;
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
  const [schemaWarning, setSchemaWarning] = useState("");
  const [snapshot, setSnapshot] = useState({
    items: [],
    reports: [],
    offers: [],
    profiles: [],
    matches: [],
    counts: {},
  });
  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setError("");
    setSchemaWarning("");
    try {
      const countQuery = async (table, apply = query => query) => {
        const result = await apply(supabase.from(table).select("id", { count: "exact", head: true }));
        if (result.error) throw result.error;
        return result.count || 0;
      };
      const countPendingOfferReviews = async () => {
        const result = await supabase.from("trade_offers")
          .select("admin_review_status", { count: "exact" })
          .eq("admin_review_status", "pending")
          .limit(0);
        if (result.error) {
          if (isMissingColumnError(result.error, "admin_review_status")) return null;
          throw result.error;
        }
        return result.count || 0;
      };
      const dayAgoIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const [
        recentItemsResult, recentReportsResult, recentProfilesResult,
        newItemsCount, totalItemsCount, pendingItemsCount, rejectedItemsCount,
        overdueReportsCount, openReportsCount, totalReportsCount, resolvedReportsCount,
        pendingOffersCount, totalOffersCount,
        newUsersCount, activeMatchesCount, totalProfilesCount, adminAccountsCount,
        flaggedProfilesCount, moderatedItemsCount, acceptedItemsCount, stalePendingItemsCount,
      ] = await Promise.all([
        supabase.from("items").select("id, title, accepted, status, created_at").neq("status", "deleted").order("created_at", { ascending: false }).limit(5),
        supabase.from("reports").select("id, status, reason, created_at, details").order("created_at", { ascending: false }).limit(5),
        supabase.from("profiles").select("id, full_name, username, is_admin, created_at, moderation_status").order("created_at", { ascending: false }).limit(5),
        countQuery("items", query => query.gte("created_at", weekAgoIso).neq("status", "deleted")),
        countQuery("items", query => query.neq("status", "deleted")),
        countQuery("items", query => query.is("accepted", null).neq("status", "deleted")),
        countQuery("items", query => query.eq("accepted", false)),
        countQuery("reports", query => query.in("status", ["open", "reviewing"]).lt("created_at", dayAgoIso)),
        countQuery("reports", query => query.in("status", ["open", "reviewing"])),
        countQuery("reports"),
        countQuery("reports", query => query.in("status", ["resolved", "dismissed", "closed"])),
        countPendingOfferReviews(),
        countQuery("trade_offers"),
        countQuery("profiles", query => query.gte("created_at", weekAgoIso)),
        countQuery("matches", query => query.eq("status", "active")),
        countQuery("profiles"),
        countQuery("profiles", query => query.eq("is_admin", true)),
        countQuery("profiles", query => query.in("moderation_status", ["warned", "suspended", "banned", "reviewing"])),
        countQuery("items", query => query.not("accepted", "is", null).neq("status", "deleted")),
        countQuery("items", query => query.eq("accepted", true)),
        countQuery("items", query => query.is("accepted", null).neq("status", "deleted").lt("created_at", dayAgoIso)),
      ]);
      for (const result of [recentItemsResult, recentReportsResult, recentProfilesResult]) {
        if (result.error) throw result.error;
      }
      if (pendingOffersCount === null) {
        setSchemaWarning(t("admin.overview.messages.offerReviewUnavailable"));
      }
      setSnapshot({
        items: recentItemsResult.data || [],
        reports: recentReportsResult.data || [],
        profiles: recentProfilesResult.data || [],
        offers: [],
        matches: [],
        counts: {
          newItems: newItemsCount, pendingItems: pendingItemsCount, rejectedItems: rejectedItemsCount,
          overdueReports: overdueReportsCount, openReports: openReportsCount, totalReports: totalReportsCount,
          resolvedReports: resolvedReportsCount, pendingOffers: pendingOffersCount, newUsers: newUsersCount,
          activeMatches: activeMatchesCount, totalProfiles: totalProfilesCount, totalItems: totalItemsCount,
          totalOffers: totalOffersCount, adminAccounts: adminAccountsCount,
          flaggedProfiles: flaggedProfilesCount, moderatedItems: moderatedItemsCount,
          acceptedItems: acceptedItemsCount, stalePendingItems: stalePendingItemsCount,
        },
      });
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
  const newItems = snapshot.counts.newItems || 0;
  const pendingItems = snapshot.counts.pendingItems || 0;
  const rejectedItems = snapshot.counts.rejectedItems || 0;
  const openReports = snapshot.counts.openReports || 0;
  const overdueReports = snapshot.counts.overdueReports || 0;
  const pendingOffers = snapshot.counts.pendingOffers;
  const newUsers = snapshot.counts.newUsers || 0;
  const activeMatches = snapshot.counts.activeMatches || 0;
  const moderatedItems = snapshot.counts.moderatedItems || 0;
  const acceptedItems = snapshot.counts.acceptedItems || 0;
  const acceptanceRate = moderatedItems ? Math.round(acceptedItems / moderatedItems * 100) : 0;
  const resolvedReports = snapshot.counts.resolvedReports || 0;
  const reportResolutionRate = snapshot.counts.totalReports ? Math.round(resolvedReports / snapshot.counts.totalReports * 100) : 0;
  const flaggedProfiles = snapshot.counts.flaggedProfiles || 0;
  const stalePendingItems = snapshot.counts.stalePendingItems || 0;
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

      {error ? <Alert color="red" title={t("admin.messages.errorTitle")} role="alert">
        <Stack gap="xs">
          <Text size="sm">{error}</Text>
          <Button size="xs" variant="default" onClick={() => void loadSnapshot()} leftSection={<RefreshCw size={14} />}>{t("admin.actions.tryAgain")}</Button>
        </Stack>
      </Alert> : null}
      {schemaWarning ? <Alert color="yellow" title={t("admin.overview.messages.partialTitle")} role="status">
        {schemaWarning}
      </Alert> : null}

      <SimpleGrid cols={{
      base: 1,
      lg: 2
    }}>
        <SummaryCard title={t("admin.overview.cards.newItems.title")} value={newItems} hint={t("admin.overview.cards.newItems.hint")} icon={GalleryHorizontal} />
        <SummaryCard title={t("admin.overview.cards.pendingItems.title")} value={pendingItems} hint={t("admin.overview.cards.pendingItems.hint")} icon={ShieldAlert} tone="warning" />
        <SummaryCard title={t("admin.overview.cards.openReports.title")} value={openReports} hint={t("admin.overview.cards.openReports.hint", {
        count: overdueReports
      })} icon={AlertTriangle} tone="error" />
        <SummaryCard title={t("admin.overview.cards.pendingOffers.title")} value={pendingOffers ?? "—"} hint={pendingOffers === null ? t("admin.overview.messages.offerReviewUnavailableShort") : t("admin.overview.cards.pendingOffers.hint")} icon={ClipboardList} tone="secondary" />
        <SummaryCard title={t("admin.overview.cards.rejectedItems.title")} value={rejectedItems} hint={t("admin.overview.cards.rejectedItems.hint")} icon={Ban} tone="error" />
        <SummaryCard title={t("admin.overview.cards.newUsers.title")} value={newUsers} hint={t("admin.overview.cards.newUsers.hint")} icon={User} tone="success" />
        <SummaryCard title={t("admin.overview.cards.activeMatches.title")} value={activeMatches} hint={t("admin.overview.cards.activeMatches.hint")} icon={MessageSquare} tone="primary" />
        <SummaryCard title={t("admin.overview.cards.adminAccounts.title")} value={snapshot.counts.adminAccounts || 0} hint={t("admin.overview.cards.adminAccounts.hint", {
        count: snapshot.counts.totalProfiles || 0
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
          })} progress={snapshot.counts.totalItems ? pendingItems / snapshot.counts.totalItems * 100 : 0} tone="warning" />
            <OverviewMetricRow label={t("admin.overview.priority.openReports")} value={openReports} helper={t("admin.overview.priority.openReportsHint", {
            count: overdueReports
          })} progress={snapshot.reports.length ? openReports / snapshot.reports.length * 100 : 0} tone="error" />
            <OverviewMetricRow label={t("admin.overview.priority.pendingOffers")} value={pendingOffers ?? "—"} helper={pendingOffers === null ? t("admin.overview.messages.offerReviewUnavailableShort") : t("admin.overview.priority.pendingOffersHint")} progress={pendingOffers != null && snapshot.counts.totalOffers ? pendingOffers / snapshot.counts.totalOffers * 100 : 0} tone="secondary" />
            <OverviewMetricRow label={t("admin.overview.priority.flaggedProfiles")} value={flaggedProfiles} helper={t("admin.overview.priority.flaggedProfilesHint")} progress={snapshot.counts.totalProfiles ? flaggedProfiles / snapshot.counts.totalProfiles * 100 : 0} tone="primary" />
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
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [viewRecord, setViewRecord] = useState(null);
  const [linkedViewState, setLinkedViewState] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [passwordResetRecord, setPasswordResetRecord] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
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
  const [searchParams] = useSearchParams();
  const resourceLabel = getResourceLabel(t, resource);
  const visibleColumns = useMemo(() => getColumnList(resource), [resource]);
  const gridLocaleText = useMemo(() => getGridLocaleText(t, resource), [resource, t]);
  const queryState = {
    query: searchParams.get(`${resource.table}.q`) || "",
    searchField: searchParams.get(`${resource.table}.field`) || resource.searchFields[0] || "",
    filter: searchParams.get(`${resource.table}.filter`) || "",
    page: Math.max(1, Number(searchParams.get(`${resource.table}.page`) || 1)),
    size: Math.max(10, Number(searchParams.get(`${resource.table}.size`) || 25)),
    sort: searchParams.get(`${resource.table}.sort`) || resource.defaultSort?.column || resource.primaryKey,
    direction: searchParams.get(`${resource.table}.dir`) || (resource.defaultSort?.ascending === false ? "desc" : "asc"),
  };
  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let query = supabase.from(resource.table).select("*", { count: "exact" });
      if (resource.table === "items") {
        query = query.neq("status", "deleted");
      }
      if (queryState.query && resource.searchFields.includes(queryState.searchField)) {
        query = query.ilike(queryState.searchField, `%${queryState.query}%`);
      }
      if (queryState.filter) {
        const [filterField, filterValue] = queryState.filter.split(":");
        const allowedFilter = resource.quickFilters?.some(filter => filter.field === filterField && filter.options.includes(filterValue));
        if (allowedFilter && resource.table === "items" && filterField === "moderation_status") {
          query = filterValue === "pending" ? query.is("accepted", null) : query.eq("accepted", filterValue === "accepted");
        } else if (allowedFilter && resource.fields[filterField] && !resource.fields[filterField].virtual) {
          query = query.eq(filterField, filterValue);
        }
      }
      const sortableField = resource.fields[queryState.sort] && !resource.fields[queryState.sort].virtual ? queryState.sort : resource.defaultSort?.column || resource.primaryKey;
      query = query.order(sortableField, { ascending: queryState.direction === "asc", nullsFirst: false });
      if (sortableField !== resource.primaryKey && resource.fields[resource.primaryKey] && !resource.fields[resource.primaryKey].virtual) {
        query = query.order(resource.primaryKey, { ascending: true });
      }
      const start = (queryState.page - 1) * queryState.size;
      query = query.range(start, start + queryState.size - 1);
      const {
        data,
        error: queryError,
        count,
      } = await query;
      if (queryError) {
        throw queryError;
      }
      let nextRows = data || [];
      setTotalRows(count ?? nextRows.length);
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
        const reasonIds = uniqueValues(nextRows.map(row => row.review_reason_id));
        if (reasonIds.length) {
          const { data: reasons, error: reasonsError } = await supabase.from("item_review_reasons").select("id, code").in("id", reasonIds);
          if (reasonsError) throw reasonsError;
          const reasonCodes = Object.fromEntries((reasons || []).map(reason => [reason.id, reason.code]));
          nextRows = nextRows.map(row => ({ ...row, review_reason_code: reasonCodes[row.review_reason_id] || "" }));
        }
      }
      nextRows = await enrichAdminRows(resource, nextRows, supabase);
      setRows(nextRows);
    } catch (loadError) {
      setRows([]);
      setTotalRows(0);
      setError(loadError.message || t("admin.messages.loadError", {
        resource: resourceLabel
      }));
    } finally {
      setLoading(false);
    }
  }, [queryState.direction, queryState.filter, queryState.page, queryState.query, queryState.searchField, queryState.size, queryState.sort, resource, resourceLabel, supabase, t]);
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
      setPendingDelete(null);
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
      setSuccess(t("admin.messages.passwordResetSuccess"));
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
      setSuccess(t("admin.messages.broadcastSuccess", {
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
      sortable: Boolean(resource.fields[column] && !resource.fields[column].virtual),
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
      minWidth: 100,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: params => {
        const row = params.row;
        const isAuditTable = isAuditOnlyResource(resource);
        return <MantineMenu position="bottom-end" withinPortal>
          <MantineMenu.Target>
            <ActionIcon variant="subtle" aria-label={t("admin.actions.rowActions")} disabled={busy}>
              <MoreHorizontal size={16} />
            </ActionIcon>
          </MantineMenu.Target>
          <MantineMenu.Dropdown>
            <MantineMenu.Item leftSection={<Eye size={16} />} onClick={() => setViewRecord(row)}>{t("admin.actions.view")}</MantineMenu.Item>
            {resource.canEdit !== false ? <MantineMenu.Item leftSection={<Pencil size={16} />} onClick={() => setEditingRecord(row)}>{t("admin.actions.edit")}</MantineMenu.Item> : null}
            {hasMessageThread(resource) ? <MantineMenu.Item leftSection={<MessageCircleMore size={16} />} onClick={() => void handleOpenConversation(row)}>{t("admin.actions.messages")}</MantineMenu.Item> : null}
            {resource.table === "profiles" ? <MantineMenu.Item leftSection={<KeyRound size={16} />} onClick={() => setPasswordResetRecord(row)}>{t("admin.actions.resetPassword")}</MantineMenu.Item> : null}
            {resource.canDelete !== false && !isAuditTable ? <>
              <MantineMenu.Divider />
              <MantineMenu.Item color="red" leftSection={<Trash2 size={16} />} onClick={() => setPendingDelete(row)}>{t("admin.actions.delete")}</MantineMenu.Item>
            </> : null}
          </MantineMenu.Dropdown>
        </MantineMenu>;
      }
    });
    return baseColumns;
  }, [busy, handleOpenConversation, handleOpenLinkedRecord, resource, t, visibleColumns]);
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
            <Badge mt="xs" variant="light">{t("admin.panel.totalCount", { count: totalRows })}</Badge>
          </Box>
          <Flex direction={{
          base: "column",
          sm: "row"
        }} gap="sm">
            <Button variant="outline" onClick={() => downloadCsv(`${resource.table}.csv`, rows, columns.filter(column => column.field !== "__actions__"))} leftSection={<DownloadIcon />}>
              {t("admin.actions.exportCsv")}
            </Button>
            <Button variant="outline" onClick={() => void loadRows()} leftSection={<RefreshCw size={16} />}>
              {t("admin.actions.refresh")}
            </Button>
            {resource.table === "notifications" ? <Button variant="outline" color="teal" onClick={() => setBroadcastOpen(true)} leftSection={<Bell size={16} />}>
                {t("admin.actions.sendBroadcast")}
              </Button> : null}
            {resource.canCreate !== false && !isAuditOnlyResource(resource) ? <Button variant="filled" onClick={() => setIsCreating(true)} leftSection={<Plus size={16} />}>
                {t("admin.actions.add")}
              </Button> : null}
          </Flex>
        </Flex>
      </Paper>

      {error ? <Alert color="red" title={t("admin.messages.errorTitle")} role="alert">
        <Stack gap="xs">
          <Text size="sm">{error}</Text>
          <Button size="xs" variant="default" onClick={() => void loadRows()} leftSection={<RefreshCw size={14} />}>{t("admin.actions.tryAgain")}</Button>
        </Stack>
      </Alert> : null}

      {success ? <Alert color="teal" role="status" withCloseButton onClose={() => setSuccess("")}>{success}</Alert> : null}

      <Paper withBorder p="lg">
        <Box>
          <ResourceTable resource={resource} rows={rows} columns={columns} loading={loading} total={totalRows} getRowId={(row, index) => getRowId(resource, row, index)} localeText={gridLocaleText} />
        </Box>
      </Paper>

      {isCreating ? <ResourceFormDrawer key={`${resource.table}-create`} open={isCreating} resource={resource} mode="create" onClose={() => setIsCreating(false)} onSubmit={handleCreate} busy={busy} supabase={supabase} /> : null}

      {editingRecord ? <ResourceFormDrawer key={`${resource.table}-edit-${getRowId(resource, editingRecord)}`} open={Boolean(editingRecord)} resource={resource} mode="edit" record={editingRecord} onClose={() => setEditingRecord(null)} onSubmit={handleUpdate} busy={busy} supabase={supabase} /> : null}

      {viewRecord ? <ResourceFormDrawer key={`${resource.table}-view-${getRowId(resource, viewRecord)}`} open={Boolean(viewRecord)} resource={resource} mode="view" record={viewRecord} onClose={() => setViewRecord(null)} onSubmit={async () => {}} busy={false} supabase={supabase} /> : null}

      {linkedViewState ? <ResourceFormDrawer key={`${linkedViewState.resource.table}-linked-view-${getRowId(linkedViewState.resource, linkedViewState.record)}`} open={Boolean(linkedViewState)} resource={linkedViewState.resource} mode="view" record={linkedViewState.record} onClose={() => setLinkedViewState(null)} onSubmit={async () => {}} busy={false} supabase={supabase} /> : null}

      {broadcastOpen ? <BroadcastNotificationDrawer open={broadcastOpen} onClose={() => setBroadcastOpen(false)} onSubmit={handleBroadcastNotification} busy={busy} /> : null}

      {passwordResetRecord ? <PasswordResetDrawer key={`password-reset-${passwordResetRecord.id}`} open={Boolean(passwordResetRecord)} record={passwordResetRecord} onClose={() => setPasswordResetRecord(null)} onSubmit={handlePasswordReset} busy={busy} /> : null}

      <Modal opened={Boolean(pendingDelete)} onClose={() => setPendingDelete(null)} title={t("admin.messages.deleteTitle")} centered>
        {pendingDelete ? <Stack>
          <Text>{t("admin.messages.deleteConfirm", { resource: resourceLabel })}</Text>
          <Paper withBorder p="sm">
            <Text fw={600}>{pendingDelete.title || pendingDelete.full_name || pendingDelete.username || pendingDelete.name_en || resourceLabel}</Text>
            <Text size="sm" c="dimmed">{pendingDelete[resource.primaryKey]}</Text>
          </Paper>
          <Text size="sm" c="dimmed">{t(resource.table === "items" ? "admin.messages.deleteItemEffect" : "admin.messages.deletePermanentEffect")}</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setPendingDelete(null)}>{t("admin.actions.cancel")}</Button>
            <Button color="red" onClick={() => void handleDelete(pendingDelete)} disabled={busy}>{busy ? t("admin.actions.deleting") : t("admin.actions.delete")}</Button>
          </Group>
        </Stack> : null}
      </Modal>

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
  return <Download size={16} />;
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
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = searchParams.get("tab") || OVERVIEW_VIEW;
  const setActiveView = useCallback((nextView) => {
    const next = new URLSearchParams(searchParams);
    if (nextView === OVERVIEW_VIEW) next.delete("tab");
    else next.set("tab", nextView);
    setSearchParams(next);
  }, [searchParams, setSearchParams]);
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
        <Stack gap="xs">
          <Text size="sm" fw="700" c="dimmed">{t("admin.nav.title")}</Text>
          <Button variant={activeView === OVERVIEW_VIEW ? "light" : "subtle"} justify="flex-start" fullWidth leftSection={<BarChart3 size={16} />} onClick={() => {
            setActiveView(OVERVIEW_VIEW);
            setNavOpen(false);
          }}>{t("admin.nav.dashboard")}</Button>
          {adminResources.map(resource => {
            const Icon = getTableIcon(resource);
            return <Button key={resource.table} variant={resource.table === activeView ? "light" : "subtle"} justify="flex-start" fullWidth leftSection={<Icon size={16} />} onClick={() => {
              setActiveView(resource.table);
              setNavOpen(false);
            }}>{getResourceLabel(t, resource)}</Button>;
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
      
      <Box p="md">
        <Grid gutter="lg">
            {!isMobile ? <Grid.Col span={{ base: 12, lg: 3 }}>
                {navContent}
              </Grid.Col> : null}

            <Grid.Col span={{ base: 12, lg: isMobile ? 12 : 9 }}><Stack gap="sm">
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
            </Stack></Grid.Col>
        </Grid>

        <Drawer
          onClose={() => setNavOpen(false)}
          opened={navOpen}
          position="bottom"
          size="100dvh"
          offset={0}
          radius={0}
          padding={0}
          withCloseButton={false}
        >
          {navContent}
        </Drawer>
      </Box>
    </>;
}
