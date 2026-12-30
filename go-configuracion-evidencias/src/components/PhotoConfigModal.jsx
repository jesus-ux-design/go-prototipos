import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Minus,
  Search,
  Trash2,
  X,
} from "lucide-react";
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
  const [applyScope, setApplyScope] = useState(() =>
    isAdd ? "all" : initialPhoto?.applyScope || "all"
  );
  const [allRequired, setAllRequired] = useState(() =>
    isAdd ? false : Boolean(initialPhoto?.allRequired)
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
    return CLIENTS.filter((c) => !q || c.name.toLowerCase().includes(q)).map(
      (c) => ({
        ...c,
        selected: Boolean(clientRules[c.id]),
      })
    );
  }, [clientSearch, clientRules]);

  const allVisibleSelected =
    autocompleteOptions.length > 0 &&
    autocompleteOptions.every((c) => c.selected);
  const someVisibleSelected =
    autocompleteOptions.some((c) => c.selected) && !allVisibleSelected;

  const summary = useMemo(
    () => summarizeClientRules(clientRules),
    [clientRules]
  );

  const handleToggleClientSelection = (clientId) => {
    setClientRules((prev) => {
      if (prev[clientId]) {
        const next = { ...prev };
        delete next[clientId];
        return next;
      }
      return {
        ...prev,
        [clientId]: "optional",
      };
    });
  };

  const handleToggleSelectAllVisible = () => {
    setClientRules((prev) => {
      const next = { ...prev };
      if (allVisibleSelected) {
        for (const opt of autocompleteOptions) {
          delete next[opt.id];
        }
      } else {
        for (const opt of autocompleteOptions) {
          if (!next[opt.id]) {
            next[opt.id] = "optional";
          }
        }
      }
      return next;
    });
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

  const hasValidSelection = applyScope === "all" || summary.totalActive > 0;

  const canSave = isAdd
    ? Boolean(
        selectedCatalogItem &&
          !existingTypeIds.includes(selectedCatalogItem.typeId) &&
          hasValidSelection
      )
    : hasValidSelection;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    const resolvedRules = applyScope === "custom" ? clientRules : {};
    if (isAdd) {
      onSave?.({
        typeId: selectedCatalogItem.typeId,
        title: selectedCatalogItem.title,
        description: selectedCatalogItem.description,
        applyScope,
        allRequired,
        clientRules: resolvedRules,
      });
    } else {
      onSave?.({
        id: initialPhoto.id,
        standardTypeId: selectedCatalogItem.typeId,
        applyScope,
        allRequired,
        clientRules: resolvedRules,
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
              Define a qué clientes aplica esta evidencia y si para cada uno es requerida u opcional.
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
                    : "Define si es requerido solicitar identificación al receptor."}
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

            {/* Row 2: Aplicar a (Todos los clientes vs Solo algunos clientes) */}
            <div className="p-[20px] flex flex-col gap-[14px]">
              <div className="flex flex-col gap-[4px]">
                <div className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
                  Aplicar a
                </div>
                <p className="m-0 text-[13px] leading-[18px] text-[var(--text-medium)]">
                  Por defecto, la evidencia aplica a todos los clientes.
                </p>
              </div>

              {/* Scope Radio Cards */}
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]"
                role="radiogroup"
                aria-label="Alcance de clientes"
              >
                <ScopeRadioCard
                  selected={applyScope === "all"}
                  label="Todos los clientes"
                  onClick={() => {
                    setApplyScope("all");
                    setAutocompleteOpen(false);
                  }}
                />
                <ScopeRadioCard
                  selected={applyScope === "custom"}
                  label="Solo algunos clientes"
                  onClick={() => setApplyScope("custom")}
                />
              </div>

              {applyScope === "all" ? (
                <div className="pt-[2px]">
                  <DSCheckbox
                    checked={allRequired}
                    label="Requerido"
                    ariaLabel="Marcar requerido para todos los clientes"
                    onChange={() => setAllRequired((v) => !v)}
                  />
                </div>
              ) : (
                <>
                  {/* Search + Multi-select Dropdown to add/remove clients */}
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
                        onClick={() => setAutocompleteOpen(true)}
                        onChange={(e) => {
                          setClientSearch(e.target.value);
                          setAutocompleteOpen(true);
                        }}
                        placeholder="Buscar y seleccionar clientes..."
                        aria-label="Buscar y seleccionar clientes"
                        aria-expanded={autocompleteOpen}
                        aria-autocomplete="list"
                        className={[
                          "go-focus w-full h-[40px] pl-[36px] rounded-[8px] bg-white border text-[14px] leading-[18px] text-[var(--text-high)] placeholder:text-[var(--text-low)] transition-colors",
                          clientSearch ? "pr-[36px]" : "pr-[12px]",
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
                        aria-multiselectable="true"
                        aria-label="Seleccionar clientes"
                        className="absolute left-0 right-0 top-[44px] z-40 bg-[var(--surface-paper,white)] rounded-[var(--radius-inputs,8px)] border border-[var(--border-default,#cbd5e1)] shadow-[0px_0px_4px_0px_#0000000a,0px_4px_8px_0px_#0000000f] overflow-hidden"
                      >
                        <div className="max-h-[264px] overflow-y-auto">
                          {autocompleteOptions.length === 0 ? (
                            <div className="p-[12px] text-[14px] leading-[18px] text-[var(--text-medium)] text-center">
                              No se encontraron clientes para &ldquo;
                              {clientSearch}&rdquo;.
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                role="option"
                                aria-selected={allVisibleSelected}
                                onClick={handleToggleSelectAllVisible}
                                className="group w-full p-[12px] border-b border-[var(--border-divider,#cbd5e1)] flex items-center gap-[12px] text-left bg-white hover:bg-[var(--surface-secondary,#f1f5f9)] transition-colors"
                              >
                                <DSCheckboxBox
                                  checked={allVisibleSelected}
                                  indeterminate={someVisibleSelected}
                                />
                                <span className="text-[16px] leading-[20px] font-normal text-[var(--text-high,#141a1f)] truncate">
                                  Seleccionar todos
                                </span>
                              </button>

                              {autocompleteOptions.map((client) => (
                                <button
                                  key={client.id}
                                  type="button"
                                  role="option"
                                  aria-selected={client.selected}
                                  onClick={() =>
                                    handleToggleClientSelection(client.id)
                                  }
                                  className="group w-full p-[12px] flex items-center gap-[12px] text-left bg-white hover:bg-[var(--surface-secondary,#f1f5f9)] transition-colors"
                                >
                                  <DSCheckboxBox checked={client.selected} />
                                  <span className="text-[16px] leading-[20px] font-normal text-[var(--text-high,#141a1f)] truncate">
                                    {client.name}
                                  </span>
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Added Clients List */}
                  <div className="border border-[var(--border-default)] rounded-[8px] overflow-hidden">
                    {addedClients.length > 0 && (
                      <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] px-[14px] py-[8px] flex items-center justify-between gap-[12px]">
                        <span className="text-[12px] leading-[16px] font-semibold text-[var(--text-medium)]">
                          Clientes agregados ({addedClients.length})
                        </span>

                        {addedClients.length > 1 && (
                          <DSCheckbox
                            checked={summary.mode === "all-required"}
                            label="Todos requeridos"
                            ariaLabel="Marcar todos los clientes agregados como requeridos"
                            onChange={() =>
                              handleSetBulkRequirement(
                                summary.mode === "all-required"
                                  ? "optional"
                                  : "required"
                              )
                            }
                          />
                        )}
                      </div>
                    )}

                    <div className="divide-y divide-[var(--border-default)] max-h-[220px] overflow-y-auto bg-white">
                      {addedClients.length === 0 ? (
                        <div className="px-[16px] py-[22px] text-[13px] leading-[18px] text-[var(--text-medium)] text-center">
                          Aún no hay clientes seleccionados. Necesitas al menos
                          uno para guardar esta evidencia. Busca un cliente
                          arriba y haz clic para agregarlo.
                        </div>
                      ) : (
                        addedClients.map((client) => {
                          const isRequired =
                            clientRules[client.id] === "required";

                          return (
                            <div
                              key={client.id}
                              className="px-[14px] py-[10px] flex items-center justify-between gap-[12px] bg-white"
                            >
                              <div className="min-w-0 flex-1">
                                <span className="text-[14px] leading-[18px] font-medium text-[var(--text-high)] truncate block">
                                  {client.name}
                                </span>
                              </div>

                              <div className="flex items-center gap-[12px] shrink-0">
                                <DSCheckbox
                                  checked={isRequired}
                                  label="Requerido"
                                  ariaLabel={`Marcar requerido para ${client.name}`}
                                  onChange={() =>
                                    handleSetClientRequirement(
                                      client.id,
                                      isRequired ? "optional" : "required"
                                    )
                                  }
                                />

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
                </>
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
            className="go-focus h-[44px] min-w-[96px] px-[18px] py-[12px] rounded-[var(--radius-buttons)] bg-[var(--primary-main)] enabled:hover:bg-[var(--primary-800)] disabled:bg-[var(--surface-disabled,#e2e8f080)] disabled:shadow-none disabled:cursor-not-allowed text-[var(--text-low-contrast,white)] text-[16px] font-semibold leading-[20px] shadow-[0px_3px_3px_#94a3b826] transition-colors inline-flex items-center justify-center"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
}

/** Radio selection card styled for "Aplicar a" scope choice. */
function ScopeRadioCard({ selected, label, onClick }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={[
        "go-focus w-full min-h-[44px] px-[14px] py-[10px] rounded-[8px] bg-white flex items-center gap-[10px] text-left transition-colors",
        selected
          ? "border-[1.5px] border-[var(--text-high,#141a1f)]"
          : "border border-[var(--border-default,#cbd5e1)] hover:border-[var(--text-medium,#3e5060)]",
      ].join(" ")}
    >
      <span
        className={[
          "w-[18px] h-[18px] rounded-full inline-flex items-center justify-center shrink-0 transition-colors",
          selected
            ? "border-[1.5px] border-[var(--text-high,#141a1f)]"
            : "border border-[var(--text-medium,#3e5060)]",
        ].join(" ")}
        aria-hidden="true"
      >
        {selected && (
          <span className="w-[10px] h-[10px] rounded-full bg-[var(--text-high,#141a1f)]" />
        )}
      </span>
      <span className="text-[14px] leading-[18px] font-medium text-[var(--text-high,#141a1f)]">
        {label}
      </span>
    </button>
  );
}

/** Shared 24x24 checkbox box styled after DS-MA-Go-Backoffice. */
function DSCheckboxBox({ checked, indeterminate = false }) {
  const isActive = checked || indeterminate;
  return (
    <span
      className={[
        "w-[24px] h-[24px] rounded-[6px] inline-flex items-center justify-center shrink-0 transition-colors",
        isActive
          ? "bg-[var(--switch-active,#26303b)] text-white"
          : "bg-white border border-[var(--border-default,#cbd5e1)] group-hover:border-[var(--text-medium,#3e5060)]",
      ].join(" ")}
      aria-hidden="true"
    >
      {checked ? (
        <Check size={16} strokeWidth={2.25} />
      ) : indeterminate ? (
        <Minus size={16} strokeWidth={2.25} />
      ) : null}
    </span>
  );
}

/** Checkbox with label styled after DS-MA-Go-Backoffice. */
function DSCheckbox({
  checked,
  label,
  ariaLabel,
  onChange,
  className = "",
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      onClick={onChange}
      className={[
        "go-focus group inline-flex items-center gap-[8px] rounded-[6px] py-[2px] text-left shrink-0 whitespace-nowrap",
        className,
      ].join(" ")}
    >
      <DSCheckboxBox checked={checked} />
      <span className="text-[14px] leading-[18px] font-medium text-[var(--text-medium,#3e5060)] group-hover:text-[var(--text-high,#141a1f)]">
        {label}
      </span>
    </button>
  );
}
