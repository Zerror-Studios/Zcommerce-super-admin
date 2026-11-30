/**
 * Store detail › Website › Website settings (backend PRD-053 D6, D9, D11)
 *
 * The per-store switch (`enabled`: the merchant edits and the storefront
 * reads the homepage and menu once on), the menu style, the route
 * templates links are built from, the fixed pages the link picker offers,
 * and the optional revalidate webhook with its secret (rotated here, shown
 * once). Save sends only the changed fields with `expectedVersion`; a
 * server `extensions.field` lands on its field. `platform:tenants:manage`
 * edits; every other role reads.
 */

import { useMutation } from "@apollo/client";
import { addToast } from "@heroui/react";
import { useState } from "react";

import {
  ROTATE_PLATFORM_WEBSITE_REVALIDATE_SECRET,
  UPDATE_PLATFORM_WEBSITE_SETTINGS,
} from "../../graphql/website";
import { errorCodeOf, errorReasonOf } from "../../lib/apollo-client";
import { mutationFailureCopy } from "../../lib/mutation-errors";
import {
  validateWebsiteSettings,
  WEBSITE_MAX_PAGES,
  WEBSITE_MENU_STYLES,
  WEBSITE_ROUTE_FIELDS,
  websiteErrorFieldOf,
  websiteSettingsDraftOf,
  websiteSettingsInputOf,
  type WebsiteSettingsDraft,
  type WebsiteSettingsErrors,
} from "../../lib/platform-website.util";
import type { Client } from "../../types";
import type {
  PlatformWebsite,
  PlatformWebsiteMenuStyle,
} from "../../types/platform-api";
import { ConfirmModal } from "../common/ConfirmModal";
import { useUnsavedChangesGuard } from "../settings/SettingsSaveBar";
import {
  Button as UiButton,
  Card,
  Chip,
  CopyableId,
  formatDate,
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
  Switch,
  toastError,
} from "../ui";
import { IconAdd, IconDelete, IconKey } from "../ui/icons";
import { InlineNotice } from "./StoreDetailParts";

// ─── Constants ────────────────────────────────────────────────────────────

const CARD_TITLE = "Website settings";
const ENABLE_HELP =
  "Set up the homepage sections and the menu once before switching this on.";

// ─── Types ────────────────────────────────────────────────────────────────

export interface StoreWebsiteSettingsCardProps {
  client: Client;
  website: PlatformWebsite;
  canManage: boolean;
  onSaved: (website: PlatformWebsite) => void;
  onReload: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────

export function StoreWebsiteSettingsCard({
  client,
  website,
  canManage,
  onSaved,
  onReload,
}: StoreWebsiteSettingsCardProps) {
  const [draft, setDraft] = useState<WebsiteSettingsDraft>(() =>
    websiteSettingsDraftOf(website),
  );
  const [errors, setErrors] = useState<WebsiteSettingsErrors>({});
  const [saving, setSaving] = useState(false);

  /* ----- Queries & Mutations ----- */
  const [updateSettings] = useMutation<{
    updatePlatformWebsiteSettings: PlatformWebsite;
  }>(UPDATE_PLATFORM_WEBSITE_SETTINGS);

  const input = canManage ? websiteSettingsInputOf(website, draft) : null;
  const changed = input !== null;
  // Leaving the page (or closing the tab) with unsaved edits asks first.
  const { dialog: discardDialog } = useUnsavedChangesGuard(changed);
  const isDisabled = !canManage || saving;

  /* ----- Handlers ----- */
  const edit = (update: (current: WebsiteSettingsDraft) => WebsiteSettingsDraft, field?: string) => {
    setDraft(update);
    if (field) setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  };

  const editPage = (index: number, part: "key" | "label" | "path") => (value: string) =>
    edit(
      (current) => ({
        ...current,
        pages: current.pages.map((page, at) => (at === index ? { ...page, [part]: value } : page)),
      }),
      `pages.${index}.${part}`,
    );

  const handleSave = async () => {
    if (!input) return;
    const local = validateWebsiteSettings(draft);
    if (Object.keys(local).length > 0) {
      setErrors(local);
      return;
    }
    setSaving(true);
    try {
      const result = await updateSettings({
        variables: { tenantId: client.id, input },
      });
      const saved = result.data?.updatePlatformWebsiteSettings;
      if (saved) {
        onSaved(saved);
        setDraft(websiteSettingsDraftOf(saved));
      }
      setErrors({});
      addToast({ title: `${client.storeName} website settings saved.` });
    } catch (error) {
      if (errorReasonOf(error) === "VERSION_CONFLICT") {
        toastError("Someone else changed these settings. The latest are loaded; make your change again.");
        onReload();
        return;
      }
      const field = websiteErrorFieldOf(error);
      if (errorCodeOf(error) === "BAD_USER_INPUT") {
        setErrors({ [field ?? "form"]: (error as Error).message });
        return;
      }
      const message = mutationFailureCopy(error);
      if (message) toastError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {discardDialog}
      <Card
        title={CARD_TITLE}
        description="How this store's homepage and menu editing works and how its links are built."
        actions={
          canManage ? (
            <>
              <UiButton
                variant="ghost"
                size="sm"
                isDisabled={!changed || saving}
                onPress={() => {
                  setDraft(websiteSettingsDraftOf(website));
                  setErrors({});
                }}
              >
                Cancel
              </UiButton>
              <UiButton
                variant="primary"
                size="sm"
                isLoading={saving}
                isDisabled={!changed}
                onPress={() => void handleSave()}
              >
                Save
              </UiButton>
            </>
          ) : null
        }
      >
        <div className="flex flex-col gap-6">
          {errors.form ? (
            <p role="alert" className="text-label text-tone-danger-text">
              {errors.form}
            </p>
          ) : null}

          {/* D9: the per-store switch. */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-body text-fg">Website editing</p>
                <p className="text-label text-fg-muted">{ENABLE_HELP}</p>
              </div>
              <div className="flex items-center gap-2">
                {website.enabled && website.enabledAt ? (
                  <span className="text-caption text-fg-muted">On since {formatDate(website.enabledAt)}</span>
                ) : null}
                <Switch
                  aria-label="Website editing for this store"
                  isSelected={draft.enabled}
                  isDisabled={isDisabled}
                  onValueChange={(enabled) => edit((current) => ({ ...current, enabled }))}
                >
                  {draft.enabled ? "On" : "Off"}
                </Switch>
              </div>
            </div>
            {draft.enabled && !website.enabled && website.sections.length === 0 ? (
              <InlineNotice>This store has no homepage sections yet. Add them below first.</InlineNotice>
            ) : null}
          </div>

          <Select
            label="Menu style"
            description={WEBSITE_MENU_STYLES.find((style) => style.value === draft.menuStyle)?.hint}
            selectedKeys={new Set([draft.menuStyle])}
            disallowEmptySelection
            isDisabled={isDisabled}
            onSelectionChange={(keys) => {
              const value = Array.from(keys as Set<string>)[0] as PlatformWebsiteMenuStyle | undefined;
              if (value) edit((current) => ({ ...current, menuStyle: value }), "menuStyle");
            }}
            isInvalid={!!errors.menuStyle}
            errorMessage={errors.menuStyle}
            className="max-w-sm"
          >
            {WEBSITE_MENU_STYLES.map((style) => (
              <SelectItem key={style.value}>{style.label}</SelectItem>
            ))}
          </Select>

          {/* D6: links are stored by id; the storefront's paths are built from these. */}
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-body text-fg">Link paths</legend>
            <p className="text-label text-fg-muted">
              The storefront's address for each kind of page, with {"{slug}"} once, e.g. /shop/{"{slug}"}.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {WEBSITE_ROUTE_FIELDS.map(({ key, label }) => (
                <Input
                  key={key}
                  label={label}
                  value={draft.routes[key]}
                  isDisabled={isDisabled}
                  onValueChange={(value) =>
                    edit((current) => ({ ...current, routes: { ...current.routes, [key]: value } }), `routes.${key}`)
                  }
                  isInvalid={!!errors[`routes.${key}`]}
                  errorMessage={errors[`routes.${key}`]}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-body text-fg">Fixed pages</legend>
            <p className="text-label text-fg-muted">
              The storefront's own pages the merchant can link to from the menu and buttons.
            </p>
            {errors.pages ? (
              <p role="alert" className="text-label text-tone-danger-text">
                {errors.pages}
              </p>
            ) : null}
            {draft.pages.length === 0 ? (
              <p className="text-label text-fg-subtle">No fixed pages.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {draft.pages.map((page, index) => (
                  <li
                    key={index}
                    className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                  >
                    <Input
                      label="Key"
                      aria-label={`Page ${index + 1}: key`}
                      value={page.key}
                      isDisabled={isDisabled}
                      onValueChange={editPage(index, "key")}
                      isInvalid={!!errors[`pages.${index}.key`]}
                      errorMessage={errors[`pages.${index}.key`]}
                    />
                    <Input
                      label="Label"
                      aria-label={`Page ${index + 1}: label`}
                      value={page.label}
                      isDisabled={isDisabled}
                      onValueChange={editPage(index, "label")}
                      isInvalid={!!errors[`pages.${index}.label`]}
                      errorMessage={errors[`pages.${index}.label`]}
                    />
                    <Input
                      label="Path"
                      aria-label={`Page ${index + 1}: path`}
                      value={page.path}
                      isDisabled={isDisabled}
                      onValueChange={editPage(index, "path")}
                      isInvalid={!!errors[`pages.${index}.path`]}
                      errorMessage={errors[`pages.${index}.path`]}
                    />
                    {canManage ? (
                      <IconButton
                        aria-label={`Remove page ${page.label || index + 1}`}
                        variant="danger"
                        size="sm"
                        className="sm:mt-6"
                        isDisabled={isDisabled}
                        onPress={() =>
                          edit(
                            (current) => ({ ...current, pages: current.pages.filter((_, at) => at !== index) }),
                            "pages",
                          )
                        }
                      >
                        <IconDelete aria-hidden />
                      </IconButton>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {canManage ? (
              <div>
                <UiButton
                  variant="secondary"
                  size="sm"
                  startIcon={<IconAdd aria-hidden />}
                  isDisabled={isDisabled || draft.pages.length >= WEBSITE_MAX_PAGES}
                  onPress={() =>
                    edit((current) => ({ ...current, pages: [...current.pages, { key: "", label: "", path: "/" }] }))
                  }
                >
                  Add page
                </UiButton>
              </div>
            ) : null}
          </fieldset>

          {/* D11: optional on-demand revalidation after a publish. */}
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-body text-fg">Revalidate webhook</legend>
            <Input
              label="Webhook URL"
              placeholder="https://store-domain/api/revalidate"
              description="Called after each publish so the storefront refreshes at once. Leave empty to rely on the timed refresh."
              value={draft.revalidateUrl}
              isDisabled={isDisabled}
              onValueChange={(value) => edit((current) => ({ ...current, revalidateUrl: value }), "revalidateUrl")}
              isInvalid={!!errors.revalidateUrl}
              errorMessage={errors.revalidateUrl}
            />
            <RevalidateSecretRow client={client} website={website} canManage={canManage} onRotated={onReload} />
          </fieldset>
        </div>
      </Card>
    </>
  );
}

// ─── Secret ───────────────────────────────────────────────────────────────

interface RevalidateSecretRowProps {
  client: Client;
  website: PlatformWebsite;
  canManage: boolean;
  onRotated: () => void;
}

function RevalidateSecretRow({ client, website, canManage, onRotated }: RevalidateSecretRowProps) {
  const [confirming, setConfirming] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);

  /* ----- Queries & Mutations ----- */
  const [rotateSecret, { loading }] = useMutation<{
    rotatePlatformWebsiteRevalidateSecret: string;
  }>(ROTATE_PLATFORM_WEBSITE_REVALIDATE_SECRET);

  /* ----- Handlers ----- */
  const rotate = async () => {
    try {
      const result = await rotateSecret({ variables: { tenantId: client.id } });
      setConfirming(false);
      const value = result.data?.rotatePlatformWebsiteRevalidateSecret;
      if (value) setSecret(value);
      onRotated();
    } catch (error) {
      setConfirming(false);
      const message = mutationFailureCopy(error);
      if (message) toastError(message);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="text-body text-fg">Webhook secret</span>
        {website.revalidateSecretSet ? (
          <Chip tone="success">Set</Chip>
        ) : (
          <Chip tone="neutral">Not set</Chip>
        )}
      </div>
      {canManage ? (
        <UiButton
          variant="secondary"
          size="sm"
          startIcon={<IconKey aria-hidden />}
          isLoading={loading && !confirming}
          onPress={() => (website.revalidateSecretSet ? setConfirming(true) : void rotate())}
        >
          {website.revalidateSecretSet ? "Rotate secret" : "Create secret"}
        </UiButton>
      ) : null}

      <ConfirmModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void rotate()}
        title="Rotate the webhook secret?"
        description="The current secret stops working at once. Put the new one in the storefront's settings straight after."
        confirmLabel="Rotate secret"
        confirmColor="warning"
        isLoading={loading}
      />

      <Modal isOpen={secret !== null} onClose={() => setSecret(null)} size="sm">
        <ModalContent>
          <ModalHeader>
            <PopupTitle icon={<IconKey aria-hidden />}>New webhook secret</PopupTitle>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-3">
              <p className="text-body text-fg-muted">
                Copy it now and put it in the storefront's settings. It isn't shown again.
              </p>
              {secret ? <CopyableId value={secret} className="break-all text-left" /> : null}
            </div>
          </ModalBody>
          <ModalFooter>
            <UiButton variant="primary" onPress={() => setSecret(null)}>
              Done
            </UiButton>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}

export default StoreWebsiteSettingsCard;
