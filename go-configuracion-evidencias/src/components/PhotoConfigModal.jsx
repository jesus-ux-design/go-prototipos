import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Minus, Search, X } from "lucide-react";
import {
  CLIENTS,
  PHOTO_TYPE_CATALOG,
  buildUniformClientRules,
  formatClientListText,
  summarizeClientRules,
} from "../data/configData.js";

export default function PhotoConfigModal({
  mode, // "add" | "edit"
  initialPhoto, // present when mode === "edit"
  existingTypeIds = [],
  onClose,
  onSave,
}) {
  const isAdd = mode === "add";

  const availableOptions = useMemo(() => {
    return PHOTO_TYPE_CATALOG.map((item) => ({
      ...item,
      alreadyAdded: existingTypeIds.includes(item.typeId),
    }));
  }, [existingTypeIds]);

  const firstAvailableType = useMemo(() => {
    return (
      availableOptions.find((o) => !o.alreadyAdded)?.typeId ||
      availableOptions[0].typeId
    );
  }, [availableOptions]);

  const [selectedTypeId, setSelectedTypeId] = useState(() =>
    isAdd
      ? firstAvailableType
      : initialPhoto?.standardTypeId ||
        initialPhoto?.typeId ||
        PHOTO_TYPE_CATALOG[0].typeId
  );
  const [clientRules, setClientRules] = useState(() =>
    isAdd
      ? buildUniformClientRules("optional")
      : { ...(initialPhoto?.clientRules || buildUniformClientRules("optional")) }
  );

  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const typeDropdownRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") {
        if (typeDropdownOpen) {
          setTypeDropdownOpen(false);
        } else {
          onClose?.();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, typeDropdownOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        typeDropdownRef.current &&
        !typeDropdownRef.current.contains(e.target)
      ) {
        setTypeDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCatalogItem = useMemo(
    () =>
      PHOTO_TYPE_CATALOG.find((item) => item.typeId === selectedTypeId) ||
      PHOTO_TYPE_CATALOG[0],
    [selectedTypeId]
  );

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return CLIENTS;
    return CLIENTS.filter((c) => c.name.toLowerCase().includes(q));
  }, [clientSearch]);

  const summary = useMemo(
    () => summarizeClientRules(clientRules),
    [clientRules]
  );

  const allChecked = summary.totalActive === CLIENTS.length;
  const someChecked = summary.totalActive > 0 && !allChecked;

  const handleToggleAllClients = () => {
    if (allChecked) {
      setClientRules({});
    } else {
      const targetLevel =
        summary.mode === "all-required" ? "required" : "optional";
      setClientRules((prev) => {
        const next = {};
        for (const c of CLIENTS) {
          next[c.id] = prev[c.id] || targetLevel;
        }
        return next;
      });
    }
  };

  const handleToggleClientActive = (clientId) => {
    setClientRules((prev) => {
      const next = { ...prev };
      if (next[clientId]) {
        delete next[clientId];
      } else {
        next[clientId] =
          summary.mode === "all-required" ? "required" : "optional";
      }
      return next;
    });
  };

  const handleSetClientRequirement = (clientId, level) => {
    setClientRules((prev) => ({
      ...prev,
      [clientId]: level,
    }));
  };

  const handleSetBulkRequirement = (level) => {
    setClientRules((prev) => {
      const activeIds = Object.keys(prev);
      const targetIds =
        activeIds.length > 0 ? activeIds : CLIENTS.map((c) => c.id);
      const next = {};
      for (const id of targetIds) {
        next[id] = level;
      }
      return next;
    });
  };

  const canSave = isAdd
    ? Boolean(
        selectedCatalogItem &&
          !existingTypeIds.includes(selectedCatalogItem.typeId) &&
          summary.totalActive > 0
      )
    : summary.totalActive > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    if (isAdd) {
      onSave?.({
        typeId: selectedCatalogItem.typeId,
        title: selectedCatalogItem.title,
        description: selectedCatalogItem.description,
        clientRules,
      });
    } else {
      onSave?.({
        id: initialPhoto.id,
        standardTypeId: selectedCatalogItem.typeId,
        clientRules,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--surface-backdrop,rgba(0,0,0,0.2))] flex items-center justify-center p-4 sm:p-[32px] animate-backdrop overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[720px] bg-[var(--surface-paper)] rounded-[16px] shadow-[0px_20px_24px_-4px_rgba(10,13,18,0.1),0px_8px_8px_-4px_rgba(10,13,18,0.04)] flex flex-col animate-modal relative my-auto"
      >
        {/* Header */}
        <div className="relative border-b border-[var(--border-divider)] px-[24px] py-[16px] flex items-start justify-between">
          <div className="flex flex-col gap-[4px] pr-[36px]">
            <h2
              id="photo-modal-title"
              className="m-0 text-[20px] leading-[24px] font-semibold text-[var(--text-high)]"
            >
              {isAdd
                ? "Agregar fotos de entrega"
                : `Configurar ${initialPhoto?.title || "foto de entrega"}`}
            </h2>
            <p className="m-0 text-[14px] leading-[18px] text-[var(--text-medium)]">
              Define a qué clientes aplica esta evidencia y si para cada uno es obligatoria u opcional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-[4px] top-[4px] w-[40px] h-[40px] inline-flex items-center justify-center rounded-[8px] text-[var(--text-low)] hover:text-[var(--text-high)] hover:bg-[var(--surface-secondary)] transition-colors"
            aria-label="Cerrar modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-[24px] bg-[var(--surface-paper)] flex flex-col gap-[16px]">
          <div className="border border-[var(--border-default)] rounded-[8px]">
            {/* Row 1: Tipo de foto (add) or Nombre estándar (edit) */}
            <div className="border-b border-[var(--border-default)] p-[20px] flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
              <div className="flex flex-col gap-[4px] flex-1 min-w-0">
                <div className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
                  {isAdd ? "Tipo de foto de entrega*" : "Nombre estándar"}
                </div>
                <div className="text-[14px] leading-[18px] text-[var(--text-medium)]">
                  {isAdd
                    ? "Define el tipo de evidencia fotográfica que se solicitará al conductor."
                    : "Define si es obligatorio solicitar identificación al receptor."}
                </div>
              </div>

              <div
                ref={typeDropdownRef}
                className="relative w-full sm:w-[260px] shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setTypeDropdownOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={typeDropdownOpen}
                  className={[
                    "w-full h-[44px] px-[12px] rounded-[8px] bg-white border flex items-center justify-between gap-[8px] text-left text-[16px] leading-[20px] text-[var(--text-high)] transition-colors",
                    typeDropdownOpen
                      ? "border-[var(--text-high)]"
                      : "border-[var(--border-default)] hover:border-[var(--text-medium)]",
                  ].join(" ")}
                >
                  <span className="truncate">
                    {selectedCatalogItem.optionLabel}
                  </span>
                  {typeDropdownOpen ? (
                    <ChevronUp
                      size={20}
                      className="shrink-0 text-[var(--text-medium)]"
                    />
                  ) : (
                    <ChevronDown
                      size={20}
                      className="shrink-0 text-[var(--text-medium)]"
                    />
                  )}
                </button>

                {typeDropdownOpen && (
                  <div
                    role="listbox"
                    aria-label={
                      isAdd
                        ? "Tipos de foto de entrega"
                        : "Opciones de nombre estándar"
                    }
                    className="absolute left-0 right-0 top-[48px] z-40 bg-[var(--surface-paper)] rounded-[8px] border border-[var(--border-default)] shadow-[0px_0px_4px_rgba(0,0,0,0.04),0px_4px_8px_rgba(0,0,0,0.08)] overflow-hidden py-[2px]"
                  >
                    {availableOptions.map((opt) => {
                      const isDisabled = isAdd && opt.alreadyAdded;
                      const isSelected = opt.typeId === selectedTypeId;
                      return (
                        <button
                          key={opt.typeId}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={isDisabled}
                          onClick={() => {
                            setSelectedTypeId(opt.typeId);
                            setTypeDropdownOpen(false);
                          }}
                          className={[
                            "w-full px-[12px] py-[11px] flex items-center justify-between gap-[8px] text-left text-[16px] leading-[20px] transition-colors",
                            isDisabled
                              ? "opacity-45 cursor-not-allowed text-[var(--text-low)]"
                              : isSelected
                                ? "bg-[var(--surface-secondary)] text-[var(--text-high)] font-medium"
                                : "bg-white text-[var(--text-high)] hover:bg-[var(--surface-secondary)]",
                          ].join(" ")}
                        >
                          <span className="truncate">{opt.optionLabel}</span>
                          {isDisabled && (
                            <span className="text-[11px] font-medium px-[6px] py-[2px] rounded-full bg-[var(--surface-secondary)] text-[var(--text-medium)] shrink-0">
                              Agregada
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Aplicar a (Clientes y obligatoriedad) */}
            <div className="p-[20px] flex flex-col gap-[14px]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[10px]">
                <div className="flex flex-col gap-[4px]">
                  <div className="flex items-center gap-[8px] flex-wrap">
                    <span className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
                      Aplicar a
                    </span>
                    {summary.mode === "mixed" && (
                      <span className="inline-flex items-center px-[8px] py-[2px] rounded-full bg-[var(--info-background)] text-[var(--info-text)] text-[11px] font-semibold">
                        Regla mixta
                      </span>
                    )}
                  </div>
                  <p className="m-0 text-[13px] leading-[18px] text-[var(--text-medium)]">
                    Agrega los clientes que desees y define su obligatoriedad.
                  </p>
                </div>

                {/* Quick Bulk Segmented Toggle */}
                <div
                  className="inline-flex items-center p-[3px] rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border-default)] shrink-0 self-start sm:self-center"
                  role="group"
                  aria-label="Aplicar obligatoriedad a todos los clientes seleccionados"
                >
                  <button
                    type="button"
                    onClick={() => handleSetBulkRequirement("optional")}
                    className={[
                      "h-[28px] px-[10px] rounded-[6px] text-[12px] leading-[16px] transition-all whitespace-nowrap",
                      summary.mode === "all-optional"
                        ? "bg-white text-[var(--text-high)] font-semibold shadow-xs"
                        : "text-[var(--text-medium)] font-medium hover:text-[var(--text-high)]",
                    ].join(" ")}
                  >
                    Todas opcionales
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetBulkRequirement("required")}
                    className={[
                      "h-[28px] px-[10px] rounded-[6px] text-[12px] leading-[16px] transition-all whitespace-nowrap",
                      summary.mode === "all-required"
                        ? "bg-[var(--warning-background)] text-[var(--warning-text)] font-semibold shadow-xs"
                        : "text-[var(--text-medium)] font-medium hover:text-[var(--text-high)]",
                    ].join(" ")}
                  >
                    Todas obligatorias
                  </button>
                </div>
              </div>

              {/* Per-client Matrix Box */}
              <div className="border border-[var(--border-default)] rounded-[8px] overflow-hidden">
                {/* Matrix Header: Select all + Search */}
                <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] px-[14px] py-[10px] flex flex-col sm:flex-row sm:items-center justify-between gap-[10px]">
                  <button
                    type="button"
                    onClick={handleToggleAllClients}
                    className="inline-flex items-center gap-[10px] text-left text-[13px] font-semibold text-[var(--text-high)]"
                  >
                    <CheckboxBox
                      checked={allChecked}
                      indeterminate={someChecked}
                    />
                    <span>
                      Todos los clientes ({summary.totalActive}/{CLIENTS.length})
                    </span>
                  </button>

                  <div className="relative w-full sm:w-[200px]">
                    <Search
                      size={15}
                      className="absolute left-[10px] top-1/2 -translate-y-1/2 text-[var(--text-low)] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      placeholder="Buscar cliente..."
                      aria-label="Buscar cliente"
                      className="go-focus w-full h-[32px] pl-[32px] pr-[10px] rounded-[6px] bg-white border border-[var(--border-default)] text-[13px] text-[var(--text-high)] placeholder:text-[var(--text-low)]"
                    />
                  </div>
                </div>

                {/* Client Rows */}
                <div className="divide-y divide-[var(--border-default)] max-h-[240px] overflow-y-auto bg-white">
                  {filteredClients.length === 0 ? (
                    <div className="px-[14px] py-[16px] text-[13px] text-[var(--text-medium)] text-center">
                      No se encontraron clientes para &ldquo;{clientSearch}&rdquo;.
                    </div>
                  ) : (
                    filteredClients.map((client) => {
                      const level = clientRules[client.id]; // "required" | "optional" | undefined
                      const isActive = Boolean(level);

                      return (
                        <div
                          key={client.id}
                          className={[
                            "px-[14px] py-[10px] flex items-center justify-between gap-[12px] transition-colors",
                            isActive
                              ? "bg-white"
                              : "bg-[var(--surface-secondary)]/45",
                          ].join(" ")}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleClientActive(client.id)}
                            className="flex items-center gap-[10px] min-w-0 text-left flex-1"
                          >
                            <CheckboxBox checked={isActive} />
                            <span
                              className={[
                                "w-[26px] h-[26px] rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0",
                                isActive
                                  ? "bg-[var(--surface-secondary)] text-[var(--text-high)] border border-[var(--border-default)]"
                                  : "bg-[var(--surface-secondary)] text-[var(--text-low)]",
                              ].join(" ")}
                              aria-hidden="true"
                            >
                              {client.short}
                            </span>
                            <span
                              className={[
                                "text-[14px] leading-[18px] truncate",
                                isActive
                                  ? "font-medium text-[var(--text-high)]"
                                  : "font-normal text-[var(--text-low)]",
                              ].join(" ")}
                            >
                              {client.name}
                            </span>
                          </button>

                          {isActive ? (
                            <div
                              role="group"
                              aria-label={`Obligatoriedad para ${client.name}`}
                              className="inline-flex items-center p-[2px] rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border-default)] shrink-0"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetClientRequirement(
                                    client.id,
                                    "optional"
                                  )
                                }
                                className={[
                                  "h-[28px] px-[10px] rounded-[6px] text-[12px] leading-[16px] transition-all",
                                  level === "optional"
                                    ? "bg-white text-[var(--text-high)] font-semibold shadow-xs"
                                    : "text-[var(--text-medium)] font-medium hover:text-[var(--text-high)]",
                                ].join(" ")}
                              >
                                Opcional
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetClientRequirement(
                                    client.id,
                                    "required"
                                  )
                                }
                                className={[
                                  "h-[28px] px-[10px] rounded-[6px] text-[12px] leading-[16px] transition-all inline-flex items-center gap-[5px]",
                                  level === "required"
                                    ? "bg-[var(--warning-background)] text-[var(--warning-text)] font-semibold shadow-xs"
                                    : "text-[var(--text-medium)] font-medium hover:text-[var(--text-high)]",
                                ].join(" ")}
                              >
                                <span
                                  className={[
                                    "w-[6px] h-[6px] rounded-full",
                                    level === "required"
                                      ? "bg-[var(--warning-text)]"
                                      : "bg-transparent",
                                  ].join(" ")}
                                  aria-hidden="true"
                                />
                                Obligatoria
                              </button>
                            </div>
                          ) : (
                            <span className="text-[12px] text-[var(--text-low)] pr-[6px]">
                              No aplica
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Live Summary Preview */}
              <div className="flex flex-wrap items-center gap-[8px] text-[12px]">
                {summary.totalActive === 0 ? (
                  <span className="text-[var(--error-text)] font-medium">
                    Selecciona al menos un cliente para guardar esta evidencia.
                  </span>
                ) : (
                  <>
                    <span className="text-[var(--text-medium)] font-medium">
                      Vista previa:
                    </span>
                    {summary.requiredClients.length > 0 && (
                      <span className="inline-flex items-center gap-[5px] px-[8px] py-[3px] rounded-full bg-[var(--warning-background)] border border-[var(--palette-light-orange-300)] text-[var(--warning-text)] font-medium">
                        <span className="w-[6px] h-[6px] rounded-full bg-[var(--warning-text)]" />
                        <span>Obligatoria:</span>
                        <strong className="font-semibold text-[var(--text-high)]">
                          {formatClientListText(
                            summary.requiredClients,
                            summary.isAllClients
                          )}
                        </strong>
                      </span>
                    )}
                    {summary.optionalClients.length > 0 && (
                      <span className="inline-flex items-center gap-[5px] px-[8px] py-[3px] rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] text-[var(--text-medium)] font-medium">
                        <span className="w-[6px] h-[6px] rounded-full bg-[var(--text-low)]" />
                        <span>Opcional:</span>
                        <strong className="font-semibold text-[var(--text-high)]">
                          {formatClientListText(
                            summary.optionalClients,
                            summary.isAllClients
                          )}
                        </strong>
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-[24px] pt-[12px] pb-[24px] bg-[var(--surface-paper)] rounded-b-[16px] flex items-center justify-end gap-[12px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[44px] min-w-[96px] px-[18px] py-[12px] rounded-[var(--radius-buttons)] text-[16px] font-semibold leading-[20px] text-[var(--text-high)] hover:bg-[var(--surface-secondary)] transition-colors inline-flex items-center justify-center"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="h-[44px] min-w-[96px] px-[18px] py-[12px] rounded-[var(--radius-buttons)] bg-[var(--primary-main)] hover:bg-[var(--primary-800)] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[16px] font-semibold leading-[20px] shadow-[0px_3px_3px_rgba(148,163,184,0.15)] transition-colors inline-flex items-center justify-center"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
}

function CheckboxBox({ checked, indeterminate = false }) {
  return (
    <span
      className={[
        "w-[20px] h-[20px] rounded-[5px] shrink-0 inline-flex items-center justify-center transition-colors",
        checked || indeterminate
          ? "bg-[var(--palette-light-neutral-700,#26303b)] text-white"
          : "bg-white border border-[var(--border-default,#cbd5e1)]",
      ].join(" ")}
      aria-hidden="true"
    >
      {checked ? (
        <Check size={13} strokeWidth={2.5} />
      ) : indeterminate ? (
        <Minus size={13} strokeWidth={2.5} />
      ) : null}
    </span>
  );
}
