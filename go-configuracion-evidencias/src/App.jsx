import React, { useMemo, useState } from "react";
import { CheckCircle2, Clock, Info, X } from "lucide-react";
import { Sidebar, Topbar } from "./components/Shell.jsx";
import DeliveryFormPanel from "./components/DeliveryFormPanel.jsx";
import PhotoConfigModal from "./components/PhotoConfigModal.jsx";
import {
  INITIAL_CONFIG,
  MAX_DELIVERY_PHOTOS,
  TOP_TABS,
  areClientRulesEqual,
} from "./data/configData.js";

function cloneConfig(cfg) {
  return JSON.parse(JSON.stringify(cfg));
}

function countConfigChanges(saved, draft) {
  let count = 0;

  for (const key of Object.keys(saved.delivery)) {
    if (saved.delivery[key] !== draft.delivery[key]) count += 1;
  }
  for (const key of Object.keys(saved.notDelivered)) {
    if (saved.notDelivered[key] !== draft.notDelivered[key]) count += 1;
  }
  for (const key of Object.keys(saved.taxesAndFees)) {
    if (saved.taxesAndFees[key] !== draft.taxesAndFees[key]) count += 1;
  }
  for (const key of Object.keys(saved.planning)) {
    if (saved.planning[key] !== draft.planning[key]) count += 1;
  }

  const savedById = new Map(saved.photos.map((p) => [p.id, p]));
  const draftById = new Map(draft.photos.map((p) => [p.id, p]));

  for (const p of draft.photos) {
    if (!savedById.has(p.id)) {
      count += 1;
    } else {
      const prev = savedById.get(p.id);
      const prevScope = prev.applyScope || "all";
      const nextScope = p.applyScope || "all";
      const rulesChanged =
        prevScope !== nextScope ||
        (nextScope === "all"
          ? Boolean(prev.allRequired) !== Boolean(p.allRequired)
          : !areClientRulesEqual(prev.clientRules, p.clientRules));
      if (
        prev.enabled !== p.enabled ||
        (prev.standardTypeId || null) !== (p.standardTypeId || null) ||
        rulesChanged
      ) {
        count += 1;
      }
    }
  }

  for (const p of saved.photos) {
    if (!draftById.has(p.id)) {
      count += 1;
    }
  }

  return count;
}

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTopTab, setActiveTopTab] = useState("modulos");
  const [activeSubTab, setActiveSubTab] = useState("formulario-entrega");

  const [savedConfig, setSavedConfig] = useState(() =>
    cloneConfig(INITIAL_CONFIG)
  );
  const [draftConfig, setDraftConfig] = useState(() =>
    cloneConfig(INITIAL_CONFIG)
  );

  // modalState: null | { mode: "add" } | { mode: "edit", photo }
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, tone = "info") => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3800);
  };

  const unsavedCount = useMemo(
    () => countConfigChanges(savedConfig, draftConfig),
    [savedConfig, draftConfig]
  );

  const handleToggleDeliveryField = (field, val) => {
    setDraftConfig((prev) => ({
      ...prev,
      delivery: { ...prev.delivery, [field]: val },
    }));
  };

  const handleToggleNotDeliveredField = (field, val) => {
    setDraftConfig((prev) => ({
      ...prev,
      notDelivered: { ...prev.notDelivered, [field]: val },
    }));
  };

  const handleToggleTaxesField = (field, val) => {
    setDraftConfig((prev) => ({
      ...prev,
      taxesAndFees: { ...prev.taxesAndFees, [field]: val },
    }));
  };

  const handleTogglePlanningField = (field, val) => {
    setDraftConfig((prev) => ({
      ...prev,
      planning: { ...prev.planning, [field]: val },
    }));
  };

  const handleTogglePhotoEnabled = (photoId, val) => {
    setDraftConfig((prev) => ({
      ...prev,
      photos: prev.photos.map((p) =>
        p.id === photoId ? { ...p, enabled: val } : p
      ),
    }));
  };

  const handleDeletePhoto = (photoId) => {
    const target = draftConfig.photos.find((p) => p.id === photoId);
    setDraftConfig((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== photoId),
    }));
    if (target) {
      showToast(`Tipo de foto "${target.title}" eliminado del borrador.`);
    }
  };

  const handleSaveModal = (payload) => {
    if (modalState?.mode === "add") {
      const newPhoto = {
        id: `custom-${payload.typeId}`,
        typeId: payload.typeId,
        title: payload.title,
        description: payload.description,
        modalDescription: payload.description,
        enabled: true,
        builtIn: false,
        applyScope: payload.applyScope || "all",
        allRequired: Boolean(payload.allRequired),
        clientRules: payload.clientRules || {},
      };

      setDraftConfig((prev) => {
        if (prev.photos.length >= MAX_DELIVERY_PHOTOS) return prev;
        const otrosIndex = prev.photos.findIndex((p) => p.id === "otros");
        if (otrosIndex === -1) {
          return { ...prev, photos: [...prev.photos, newPhoto] };
        }
        const nextPhotos = [
          ...prev.photos.slice(0, otrosIndex),
          newPhoto,
          ...prev.photos.slice(otrosIndex),
        ];
        return { ...prev, photos: nextPhotos };
      });
      setModalState(null);
      showToast(`"${payload.title}" agregado a Fotos de entrega.`);
    } else if (modalState?.mode === "edit") {
      const hasAnyRequired =
        payload.applyScope === "all"
          ? Boolean(payload.allRequired)
          : Object.values(payload.clientRules || {}).some(
              (v) => v === "required"
            );
      setDraftConfig((prev) => ({
        ...prev,
        photos: prev.photos.map((p) => {
          if (p.id !== payload.id) return p;
          return {
            ...p,
            enabled: hasAnyRequired ? true : p.enabled,
            standardTypeId: payload.standardTypeId ?? p.standardTypeId,
            applyScope: payload.applyScope || "all",
            allRequired: Boolean(payload.allRequired),
            clientRules: payload.clientRules || {},
          };
        }),
      }));
      setModalState(null);
    }
  };

  const handleDiscardChanges = () => {
    setDraftConfig(cloneConfig(savedConfig));
    showToast("Se descartaron los cambios sin guardar.");
  };

  const handleSaveAllChanges = () => {
    setSavedConfig(cloneConfig(draftConfig));
    showToast("Cambios guardados correctamente.", "success");
  };

  const handleResetDemo = () => {
    const fresh = cloneConfig(INITIAL_CONFIG);
    setSavedConfig(fresh);
    setDraftConfig(cloneConfig(fresh));
    setActiveTopTab("modulos");
    setActiveSubTab("formulario-entrega");
    setModalState(null);
    showToast("Flujo restablecido al estado inicial.");
  };

  const existingCustomTypeIds = useMemo(
    () => draftConfig.photos.filter((p) => !p.builtIn).map((p) => p.typeId),
    [draftConfig.photos]
  );

  return (
    <div className="flex min-h-screen bg-[var(--surface-secondary)] text-[var(--text-high)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        onSelectNav={(label) => {
          if (label === "Configuración") {
            setActiveTopTab("modulos");
          } else {
            showToast(`Vista "${label}" no forma parte de este flujo.`);
          }
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <Topbar
          onResetDemo={handleResetDemo}
          onActionInfo={(msg) => showToast(msg)}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-[44px] pt-[20px] pb-[44px] flex flex-col gap-[24px]">
          {/* Header */}
          <div className="flex items-center justify-between gap-[16px]">
            <h1 className="m-0 text-[28px] sm:text-[32px] leading-[40px] font-medium text-[var(--text-high)]">
              Configuración
            </h1>
          </div>

          {/* Navigation menu tabs */}
          <div
            role="tablist"
            aria-label="Secciones de configuración"
            className="flex items-stretch w-full overflow-x-auto"
          >
            {TOP_TABS.map((tab) => {
              const isActive = tab.id === activeTopTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTopTab(tab.id)}
                  className={[
                    "h-[42px] px-[24px] py-[12px] rounded-tl-[12px] rounded-tr-[12px] text-[14px] leading-[18px] whitespace-nowrap transition-colors shrink-0",
                    isActive
                      ? "border-b-[3px] border-[var(--text-medium)] font-semibold text-[var(--text-high)]"
                      : "border-b border-[var(--border-default)] font-medium text-[var(--text-medium)] hover:text-[var(--text-high)]",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
            <div className="flex-1 border-b border-[var(--border-default)]" />
          </div>

          {/* Tab Panel */}
          {activeTopTab === "modulos" ? (
            <DeliveryFormPanel
              activeSubTab={activeSubTab}
              onSelectSubTab={setActiveSubTab}
              config={draftConfig}
              onToggleDeliveryField={handleToggleDeliveryField}
              onTogglePhotoEnabled={handleTogglePhotoEnabled}
              onDeletePhoto={handleDeletePhoto}
              onOpenAddPhoto={() => setModalState({ mode: "add" })}
              onOpenEditPhoto={(photo) =>
                setModalState({ mode: "edit", photo })
              }
              onToggleNotDeliveredField={handleToggleNotDeliveredField}
              onToggleTaxesField={handleToggleTaxesField}
              onTogglePlanningField={handleTogglePlanningField}
            />
          ) : (
            <div className="bg-[var(--surface-paper)] rounded-[8px] p-[24px] flex flex-col gap-[12px] items-start border border-[var(--border-default)]">
              <h2 className="m-0 text-[18px] font-semibold text-[var(--text-high)]">
                {TOP_TABS.find((t) => t.id === activeTopTab)?.label}
              </h2>
              <p className="m-0 text-[14px] text-[var(--text-medium)] max-w-[600px]">
                Esta pestaña muestra información general de la cuenta{" "}
                <strong>Proships</strong>. La configuración de tipos de
                evidencia y fotos de entrega se gestiona dentro de{" "}
                <strong>Módulos &rarr; Formulario de entrega</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTopTab("modulos");
                  setActiveSubTab("formulario-entrega");
                }}
                className="mt-[4px] h-[36px] px-[16px] rounded-[var(--radius-buttons)] bg-[var(--primary-main)] hover:bg-[var(--primary-800)] text-white text-[14px] font-semibold transition-colors"
              >
                Ir a Módulos
              </button>
            </div>
          )}
        </main>

        {/* Sticky Unsaved Changes Footer */}
        {unsavedCount > 0 && (
          <div className="sticky bottom-0 z-20 bg-[var(--surface-paper)] border-t border-[var(--border-default)] shadow-[0px_0px_2px_rgba(0,0,0,0.04),0px_-8px_8px_rgba(0,0,0,0.08)] px-4 sm:px-[44px] lg:px-[64px] py-[12px] flex items-center justify-between gap-[16px] sm:gap-[24px] flex-wrap animate-backdrop">
            <div className="flex items-center gap-[6px] text-[14px] leading-[18px] font-semibold text-[var(--text-low)]">
              <Clock size={16} aria-hidden="true" />
              <span>
                {unsavedCount}{" "}
                {unsavedCount === 1 ? "cambio sin guardar" : "cambios sin guardar"}
              </span>
            </div>

            <div className="flex items-center gap-[12px] ml-auto">
              <button
                type="button"
                onClick={handleDiscardChanges}
                className="h-[44px] min-w-[96px] px-[18px] py-[12px] rounded-[var(--radius-buttons)] text-[16px] leading-[20px] font-semibold text-[var(--text-high)] hover:bg-[var(--surface-secondary)] transition-colors inline-flex items-center justify-center"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={handleSaveAllChanges}
                className="h-[44px] min-w-[96px] px-[18px] py-[12px] rounded-[var(--radius-buttons)] bg-[var(--primary-main)] hover:bg-[var(--primary-800)] text-white text-[16px] leading-[20px] font-semibold shadow-[0px_3px_3px_rgba(148,163,184,0.15)] transition-colors inline-flex items-center justify-center"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Photo Modal */}
      {modalState && (
        <PhotoConfigModal
          mode={modalState.mode}
          initialPhoto={modalState.photo}
          existingTypeIds={existingCustomTypeIds}
          onClose={() => setModalState(null)}
          onSave={handleSaveModal}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={[
            "fixed top-[72px] right-[24px] z-50 max-w-[380px] rounded-[12px] px-[14px] py-[12px] shadow-[var(--shadow-lg)] border flex items-center gap-[10px] text-[13px] font-medium animate-modal",
            toast.tone === "success"
              ? "bg-[var(--success-background)] border-[var(--success-border)] text-[var(--success-text)]"
              : "bg-[var(--surface-paper)] border-[var(--border-default)] text-[var(--text-high)]",
          ].join(" ")}
        >
          {toast.tone === "success" ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : (
            <Info size={18} className="shrink-0 text-[var(--primary-main)]" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[var(--text-low)] hover:text-[var(--text-high)]"
            aria-label="Cerrar aviso"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
