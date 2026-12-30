import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Search, Trash2, X } from "lucide-react";
import {
  CLIENTS,
  PHOTO_TYPE_CATALOG,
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
    isAdd ? {} : { ...(initialPhoto?.clientRules || {}) }
  );

  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [autocompleteOpen, setAutocompleteOpen] = useState(false);
  const typeDropdownRef = useRef(null);
  const autocompleteRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") {
        if (typeDropdownOpen) {
          setTypeDropdownOpen(false);
        } else if (autocompleteOpen) {
          setAutocompleteOpen(false);
        } else {
          onClose?.();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, typeDropdownOpen, autocompleteOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        typeDropdownRef.current &&
        !typeDropdownRef.current.contains(e.target)
      ) {
        setTypeDropdownOpen(false);
      }
      if (
        autocompleteRef.current &&
        !autocompleteRef.current.contains(e.target)
      ) {
        setAutocompleteOpen(false);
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

  const addedClients = useMemo(
    () => CLIENTS.filter((c) => Boolean(clientRules[c.id])),
    [clientRules]
  );

  const autocompleteOptions = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return CLIENTS.filter((c) => {
      const alreadyAdded = Boolean(clientRules[c.id]);
      if (!q) return !alreadyAdded;
      return c.name.toLowerCase().includes(q);
    }).map((c) => ({
      ...c,
      alreadyAdded: Boolean(clientRules[c.id]),
    }));
  }, [clientSearch, clientRules]);

  const summary = useMemo(
    () => summarizeClientRules(clientRules),
    [clientRules]
  );

  const handleAddClient = (clientId) => {
    setClientRules((prev) => {
      if (prev[clientId]) return prev;
      return {
        ...prev,
        [clientId]: "optional",
      };
    });
    setClientSearch("");
    setAutocompleteOpen(false);
  };

  const handleRemoveClient = (clientId) => {
    setClientRules((prev) => {
      const next = { ...prev };
      delete next[clientId];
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
      if (activeIds.length === 0) return prev;
      const next = {};
      for (const id of activeIds) {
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
                {addedClients.length > 1 && (
                  <div
                    className="inline-flex items-center p-[3px] rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border-default)] shrink-0 self-start sm:self-center"
                    role="group"
                    aria-label="Aplicar obligatoriedad a todos los clientes agregados"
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
                )}
              </div>

              {/* Search + Autocomplete to add clients */}
              <div ref={autocompleteRef} className="relative">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-[12px] top-1/2 -translate-y-1/2 text-[var(--text-low)] pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={clientSearch}
                    onFocus={() => setAutocompleteOpen(true)}
                    onChange={(e) => {
                      setClientSearch(e.target.value);
                      setAutocompleteOpen(true);
                    }}
                    placeholder="Buscar cliente para agregar..."
                    aria-label="Buscar cliente para agregar"
                    aria-expanded={autocompleteOpen}
                    aria-autocomplete="list"
                    className={[
                      "go-focus w-full h-[40px] pl-[36px] pr-[36px] rounded-[8px] bg-white border text-[14px] leading-[18px] text-[var(--text-high)] placeholder:text-[var(--text-low)] transition-colors",
                      autocompleteOpen
                        ? "border-[var(--text-high)]"
                        : "border-[var(--border-default)] hover:border-[var(--text-medium)]",
                    ].join(" ")}
                  />
                  {clientSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setClientSearch("");
                        setAutocompleteOpen(true);
                      }}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-[8px] top-1/2 -translate-y-1/2 w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center text-[var(--text-low)] hover:text-[var(--text-high)] hover:bg-[var(--surface-secondary)]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {autocompleteOpen && (
                  <div
                    role="listbox"
                    aria-label="Sugerencias de clientes"
                    className="absolute left-0 right-0 top-[44px] z-40 bg-[var(--surface-paper)] rounded-[8px] border border-[var(--border-default)] shadow-[0px_0px_4px_rgba(0,0,0,0.04),0px_6px_12px_rgba(0,0,0,0.1)] max-h-[210px] overflow-y-auto py-[4px]"
                  >
                    {autocompleteOptions.length === 0 ? (
                      <div className="px-[12px] py-[12px] text-[13px] text-[var(--text-medium)] text-center">
                        {clientSearch.trim()
                          ? `No se encontraron clientes para "${clientSearch}".`
                          : "Ya agregaste todos los clientes disponibles."}
                      </div>
                    ) : (
                      autocompleteOptions.map((client) => (
                        <button
                          key={client.id}
                          type="button"
                          role="option"
                          disabled={client.alreadyAdded}
                          onClick={() => handleAddClient(client.id)}
                          className={[
                            "w-full px-[12px] py-[9px] flex items-center justify-between gap-[10px] text-left transition-colors",
                            client.alreadyAdded
                              ? "opacity-50 cursor-not-allowed bg-white"
                              : "bg-white hover:bg-[var(--surface-secondary)]",
                          ].join(" ")}
                        >
                          <span className="flex items-center gap-[10px] min-w-0">
                            <span
                              className="w-[24px] h-[24px] rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] text-[10px] font-bold text-[var(--text-high)] inline-flex items-center justify-center shrink-0"
                              aria-hidden="true"
                            >
                              {client.short}
                            </span>
                            <span className="text-[14px] leading-[18px] font-medium text-[var(--text-high)] truncate">
                              {client.name}
                            </span>
                          </span>

                          {client.alreadyAdded ? (
                            <span className="text-[11px] font-medium px-[8px] py-[2px] rounded-full bg-[var(--surface-secondary)] text-[var(--text-medium)] shrink-0">
                              Agregado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-[4px] text-[12px] font-semibold text-[var(--primary-main)] shrink-0">
                              <Plus size={14} aria-hidden="true" />
                              Agregar
                            </span>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Added Clients List */}
              <div className="border border-[var(--border-default)] rounded-[8px] overflow-hidden">
                {addedClients.length > 0 && (
                  <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] px-[14px] py-[8px] flex items-center justify-between">
                    <span className="text-[12px] leading-[16px] font-semibold text-[var(--text-medium)]">
                      Clientes agregados ({addedClients.length})
                    </span>
                  </div>
                )}

                <div className="divide-y divide-[var(--border-default)] max-h-[220px] overflow-y-auto bg-white">
                  {addedClients.length === 0 ? (
                    <div className="px-[16px] py-[22px] text-[13px] leading-[18px] text-[var(--text-medium)] text-center">
                      Aún no hay clientes agregados. Busca un cliente arriba y haz clic para agregarlo.
                    </div>
                  ) : (
                    addedClients.map((client) => {
                      const level = clientRules[client.id];

                      return (
                        <div
                          key={client.id}
                          className="px-[14px] py-[10px] flex items-center justify-between gap-[12px] bg-white"
                        >
                          <div className="flex items-center gap-[10px] min-w-0 flex-1">
                            <span
                              className="w-[26px] h-[26px] rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0 bg-[var(--surface-secondary)] text-[var(--text-high)] border border-[var(--border-default)]"
                              aria-hidden="true"
                            >
                              {client.short}
                            </span>
                            <span className="text-[14px] leading-[18px] font-medium text-[var(--text-high)] truncate">
                              {client.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-[8px] shrink-0">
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

                            <button
                              type="button"
                              onClick={() => handleRemoveClient(client.id)}
                              aria-label={`Remover ${client.name}`}
                              title={`Remover ${client.name}`}
                              className="go-focus w-[32px] h-[32px] rounded-[8px] bg-white border border-[var(--border-default)] hover:bg-[var(--error-background)] hover:border-[var(--error-border)] hover:text-[var(--error-text)] text-[var(--text-medium)] inline-flex items-center justify-center transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {summary.totalActive === 0 && (
                <div className="text-[12px]">
                  <span className="text-[var(--error-text)] font-medium">
                    Agrega al menos un cliente para guardar esta evidencia.
                  </span>
                </div>
              )}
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
