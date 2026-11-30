/**
 * Store detail › Website › Homepage layout (spec §3.5, backend PRD-053 D3)
 *
 * The store's fixed homepage sections in order: name, type and the key
 * limits. Only Zerror changes the layout (add, rename, set limits, retype,
 * delete, reorder); the merchant edits what's inside each section. A type
 * change wipes the section's content, so the server answers
 * `SECTION_HAS_CONTENT` and the console asks before sending `confirmReset`.
 * Reorder is up / down buttons (no drag-and-drop library in the console).
 * Featured products and USP items have no server default, so the form
 * always sends every limit of the type. `platform:tenants:manage` edits.
 */

import { useMutation } from "@apollo/client";
import { addToast } from "@heroui/react";
import { useState } from "react";

import {
  ADD_PLATFORM_HOMEPAGE_SECTION,
  DELETE_PLATFORM_HOMEPAGE_SECTION,
  REORDER_PLATFORM_HOMEPAGE_SECTIONS,
  UPDATE_PLATFORM_HOMEPAGE_SECTION,
} from "../../graphql/website";
import { errorCodeOf, errorReasonOf } from "../../lib/apollo-client";
import { mutationFailureCopy } from "../../lib/mutation-errors";
import {
  movedWebsiteSectionIds,
  sortedWebsiteSections,
  validateWebsiteSectionName,
  WEBSITE_LIMIT_FIELDS,
  WEBSITE_SECTION_NAME_MAX_LENGTH,
  WEBSITE_SECTION_TYPES,
  websiteErrorFieldOf,
  websiteLimitsDraftOf,
  websiteLimitsInputOf,
  websiteLimitsSummary,
  websiteSectionTypeLabel,
  type WebsiteLimitKey,
  type WebsiteLimitsDraft,
  type WebsiteLimitsErrors,
} from "../../lib/platform-website.util";
import type { Client } from "../../types";
import type {
  PlatformHomepageSection,
  PlatformWebsite,
  PlatformWebsiteSectionType,
} from "../../types/platform-api";
import { ConfirmModal } from "../common/ConfirmModal";
import {
  Button as UiButton,
  Card,
  Chip,
  EmptyState,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  PopupTitle,
  Select,
  SelectItem,
  toastError,
} from "../ui";
import {
  IconAdd,
  IconChevronUp,
  IconDelete,
  IconDropdown,
  IconEdit,
  IconHome,
} from "../ui/icons";

// ─── Constants ────────────────────────────────────────────────────────────

/** Every limit key, to place a server `limits.<key>` error on its field. */
const WEBSITE_LIMIT_KEYS: Record<WebsiteLimitKey, true> = {
  slidesMin: true,
  slidesMax: true,
  products: true,
  tiles: true,
  items: true,
  quotesMin: true,
  quotesMax: true,
  headingMax: true,
  subTextMax: true,
  textMax: true,
  buttonTextMax: true,
};

// ─── Types ────────────────────────────────────────────────────────────────

type WebsiteMutationData = Record<string, PlatformWebsite | undefined>;

export interface StoreHomepageLayoutCardProps {
  client: Client;
  website: PlatformWebsite;
  canManage: boolean;
  onSaved: (website: PlatformWebsite) => void;
}

/** `null` = closed; `"add"` = a new section; a section = edit it. */
type DialogTarget = null | "add" | PlatformHomepageSection;

// ─── Helpers ──────────────────────────────────────────────────────────────

const firstWebsite = (data: WebsiteMutationData | null | undefined) =>
  data ? Object.values(data).find((value): value is PlatformWebsite => !!value) : undefined;

// ─── Component ────────────────────────────────────────────────────────────

export function StoreHomepageLayoutCard({ client, website, canManage, onSaved }: StoreHomepageLayoutCardProps) {
  const [dialog, setDialog] = useState<DialogTarget>(null);
  const [deleting, setDeleting] = useState<PlatformHomepageSection | null>(null);

  /* ----- Queries & Mutations ----- */
  const [reorderSections, reorder] = useMutation<WebsiteMutationData>(REORDER_PLATFORM_HOMEPAGE_SECTIONS);
  const [deleteSection, removal] = useMutation<WebsiteMutationData>(DELETE_PLATFORM_HOMEPAGE_SECTION);

  const sections = sortedWebsiteSections(website.sections);
  const busy = reorder.loading || removal.loading;

  /* ----- Handlers ----- */
  const move = async (section: PlatformHomepageSection, delta: -1 | 1) => {
    const sectionIds = movedWebsiteSectionIds(sections, section._id, delta);
    if (!sectionIds) return;
    try {
      const result = await reorderSections({ variables: { tenantId: client.id, sectionIds } });
      const saved = firstWebsite(result.data);
      if (saved) onSaved(saved);
    } catch (error) {
      const message = mutationFailureCopy(error);
      if (message) toastError(message);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const result = await deleteSection({ variables: { tenantId: client.id, sectionId: deleting._id } });
      const saved = firstWebsite(result.data);
      if (saved) onSaved(saved);
      addToast({ title: `"${deleting.name}" removed from the homepage.` });
      setDeleting(null);
    } catch (error) {
      setDeleting(null);
      const message = mutationFailureCopy(error);
      if (message) toastError(message);
    }
  };

  return (
    <Card
      title="Homepage layout"
      description="The merchant edits what's inside each section; only Zerror changes the layout."
      actions={
        canManage ? (
          <UiButton variant="secondary" size="sm" startIcon={<IconAdd aria-hidden />} onPress={() => setDialog("add")}>
            Add section
          </UiButton>
        ) : null
      }
    >
      {sections.length === 0 ? (
        <EmptyState
          compact
          icon={IconHome}
          title="No homepage sections yet"
          description={
            canManage
              ? "Add the sections of this store's homepage design, top to bottom."
              : "Zerror hasn't set up this store's homepage yet."
          }
        />
      ) : (
        <ol className="flex flex-col divide-y divide-line-subtle" aria-busy={busy || undefined}>
          {sections.map((section, index) => {
            const summary = websiteLimitsSummary(section.type, section.limits);
            return (
              <li key={section._id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="w-6 shrink-0 text-label tabular-nums text-fg-muted">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-body text-fg">{section.name}</span>
                    <Chip tone="neutral" dot={false}>
                      {websiteSectionTypeLabel(section.type)}
                    </Chip>
                    {section.edited ? <Chip tone="info">Unpublished changes</Chip> : null}
                  </div>
                  {summary ? <p className="mt-0.5 text-caption text-fg-muted">{summary}</p> : null}
                </div>
                {canManage ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      aria-label={`Move ${section.name} up`}
                      size="sm"
                      isDisabled={busy || index === 0}
                      onPress={() => void move(section, -1)}
                    >
                      <IconChevronUp aria-hidden />
                    </IconButton>
                    <IconButton
                      aria-label={`Move ${section.name} down`}
                      size="sm"
                      isDisabled={busy || index === sections.length - 1}
                      onPress={() => void move(section, 1)}
                    >
                      <IconDropdown aria-hidden />
                    </IconButton>
                    <IconButton
                      aria-label={`Edit ${section.name}`}
                      size="sm"
                      isDisabled={busy}
                      onPress={() => setDialog(section)}
                    >
                      <IconEdit aria-hidden />
                    </IconButton>
                    <IconButton
                      aria-label={`Delete ${section.name}`}
                      variant="danger"
                      size="sm"
                      isDisabled={busy}
                      onPress={() => setDeleting(section)}
                    >
                      <IconDelete aria-hidden />
                    </IconButton>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}

      {dialog ? (
        <SectionDialog
          client={client}
          section={dialog === "add" ? null : dialog}
          onSaved={onSaved}
          onClose={() => setDialog(null)}
        />
      ) : null}

      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description={
          deleting?.hasContent
            ? "The section and the merchant's content in it leave the homepage."
            : "The section leaves the homepage; the others close the gap."
        }
        confirmLabel="Delete section"
        confirmColor="danger"
        isLoading={removal.loading}
      />
    </Card>
  );
}

// ─── Section dialog ───────────────────────────────────────────────────────

interface SectionDialogProps {
  client: Client;
  /** `null` adds a section. */
  section: PlatformHomepageSection | null;
  onSaved: (website: PlatformWebsite) => void;
  onClose: () => void;
}

function SectionDialog({ client, section, onSaved, onClose }: SectionDialogProps) {
  const initialType: PlatformWebsiteSectionType = section?.type ?? "HERO";
  const [type, setType] = useState<PlatformWebsiteSectionType>(initialType);
  const [name, setName] = useState(section?.name ?? websiteSectionTypeLabel(initialType));
  const [nameTouched, setNameTouched] = useState(!!section);
  const [limits, setLimits] = useState<WebsiteLimitsDraft>(() =>
    websiteLimitsDraftOf(initialType, section?.limits),
  );
  const [errors, setErrors] = useState<WebsiteLimitsErrors & { name?: string; type?: string; form?: string }>({});
  const [confirmingReset, setConfirmingReset] = useState(false);

  /* ----- Queries & Mutations ----- */
  const [addSection, adding] = useMutation<WebsiteMutationData>(ADD_PLATFORM_HOMEPAGE_SECTION);
  const [updateSection, updating] = useMutation<WebsiteMutationData>(UPDATE_PLATFORM_HOMEPAGE_SECTION);
  const saving = adding.loading || updating.loading;
  const retype = !!section && type !== section.type;

  /* ----- Handlers ----- */
  const pickType = (next: PlatformWebsiteSectionType) => {
    setType(next);
    setLimits(websiteLimitsDraftOf(next, section && next === section.type ? section.limits : null));
    if (!nameTouched) setName(websiteSectionTypeLabel(next));
    setErrors({});
  };

  const save = async (confirmReset = false) => {
    const nameError = validateWebsiteSectionName(name);
    const checked = websiteLimitsInputOf(type, limits);
    if (nameError || Object.keys(checked.errors).length > 0) {
      setErrors({ ...checked.errors, name: nameError });
      return;
    }
    try {
      const result = section
        ? await updateSection({
            variables: {
              tenantId: client.id,
              sectionId: section._id,
              input: {
                name: name.trim(),
                limits: checked.input,
                ...(retype ? { type } : {}),
              },
              confirmReset,
            },
          })
        : await addSection({
            variables: {
              tenantId: client.id,
              input: { type, name: name.trim(), limits: checked.input },
            },
          });
      const saved = firstWebsite(result.data);
      if (saved) onSaved(saved);
      addToast({ title: section ? `"${name.trim()}" saved.` : `"${name.trim()}" added to the homepage.` });
      onClose();
    } catch (error) {
      if (errorReasonOf(error) === "SECTION_HAS_CONTENT") {
        setConfirmingReset(true);
        return;
      }
      setConfirmingReset(false);
      if (errorCodeOf(error) === "BAD_USER_INPUT") {
        const field = websiteErrorFieldOf(error) ?? "form";
        const key = field.startsWith("limits.") ? field.slice("limits.".length) : field;
        const placed = key in WEBSITE_LIMIT_KEYS || key === "name" || key === "type";
        setErrors({ [placed ? key : "form"]: (error as Error).message });
        return;
      }
      const message = mutationFailureCopy(error);
      if (message) toastError(message);
    }
  };

  const typeHint = WEBSITE_SECTION_TYPES.find((entry) => entry.type === type)?.hint;

  return (
    <>
      <Modal isOpen onClose={saving ? () => undefined : onClose} size="md">
        <ModalContent>
          <ModalHeader>
            <PopupTitle icon={<IconHome aria-hidden />}>{section ? `Edit ${section.name}` : "Add a homepage section"}</PopupTitle>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-4">
              {section ? null : (
                <p className="text-body text-fg-muted">New sections go at the bottom; move them after.</p>
              )}
              <Select
                label="Type"
                description={retype && section?.hasContent ? "Changing the type wipes the merchant's content in this section." : typeHint}
                selectedKeys={new Set([type])}
                disallowEmptySelection
                isDisabled={saving}
                onSelectionChange={(keys) => {
                  const value = Array.from(keys as Set<string>)[0] as PlatformWebsiteSectionType | undefined;
                  if (value) pickType(value);
                }}
                isInvalid={!!errors.type}
                errorMessage={errors.type}
              >
                {WEBSITE_SECTION_TYPES.map((entry) => (
                  <SelectItem key={entry.type}>{entry.label}</SelectItem>
                ))}
              </Select>
              <Input
                label="Name"
                description="What the merchant sees in their section list, e.g. New arrivals."
                maxLength={WEBSITE_SECTION_NAME_MAX_LENGTH}
                value={name}
                isDisabled={saving}
                onValueChange={(value) => {
                  setName(value);
                  setNameTouched(true);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
                isInvalid={!!errors.name}
                errorMessage={errors.name}
              />
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-body text-fg">Limits</legend>
                {type === "BLOG" ? (
                  <p className="text-label text-fg-muted">Always the latest 3 published posts.</p>
                ) : null}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {WEBSITE_LIMIT_FIELDS[type].map((field) => (
                    <Input
                      key={field.key}
                      label={field.label}
                      description={`${field.min}–${field.max}`}
                      inputMode="numeric"
                      value={limits[field.key] ?? ""}
                      isDisabled={saving}
                      onValueChange={(value) => {
                        setLimits((current) => ({ ...current, [field.key]: value }));
                        setErrors((current) => ({ ...current, [field.key]: undefined, form: undefined }));
                      }}
                      isInvalid={!!errors[field.key]}
                      errorMessage={errors[field.key]}
                    />
                  ))}
                </div>
              </fieldset>
              {errors.form ? (
                <p role="alert" className="text-label text-tone-danger-text">
                  {errors.form}
                </p>
              ) : null}
            </div>
          </ModalBody>
          <ModalFooter>
            <UiButton variant="secondary" onPress={onClose} isDisabled={saving}>
              Cancel
            </UiButton>
            <UiButton variant="primary" isLoading={saving && !confirmingReset} onPress={() => void save()}>
              {section ? "Save" : "Add section"}
            </UiButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmModal
        isOpen={confirmingReset}
        onClose={() => setConfirmingReset(false)}
        onConfirm={() => void save(true)}
        title={`Change the type of "${section?.name ?? ""}"?`}
        description="The merchant's content and unpublished changes in this section are wiped. They start again from empty."
        confirmLabel="Change type"
        confirmColor="warning"
        isLoading={updating.loading}
      />
    </>
  );
}

export default StoreHomepageLayoutCard;
