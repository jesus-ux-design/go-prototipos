import React from "react";
import { Plus, Settings, Trash2 } from "lucide-react";
import Switch from "./Switch.jsx";
import {
  MAX_DELIVERY_PHOTOS,
  MODULE_SUBTABS,
  summarizeClientRules,
} from "../data/configData.js";

export default function DeliveryFormPanel({
  activeSubTab,
  onSelectSubTab,
  config,
  onToggleDeliveryField,
  onTogglePhotoEnabled,
  onDeletePhoto,
  onOpenAddPhoto,
  onOpenEditPhoto,
  onToggleNotDeliveredField,
  onToggleTaxesField,
  onTogglePlanningField,
}) {
  const { delivery, photos, notDelivered, taxesAndFees, planning } = config;
  const maxPhotosReached = photos.length >= MAX_DELIVERY_PHOTOS;

  return (
    <div className="bg-[var(--surface-paper)] rounded-[8px] p-4 sm:p-[24px] flex flex-col md:flex-row items-start gap-5 md:gap-0 w-full">
      {/* Vertical Sub-Tabs */}
      <nav
        aria-label="Subsecciones de módulos"
        className="w-full md:w-[200px] shrink-0 flex flex-row md:flex-col overflow-x-auto"
      >
        {MODULE_SUBTABS.map((tab) => {
          const isActive = tab.id === activeSubTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSubTab(tab.id)}
              className={[
                "h-[44px] px-[12px] flex items-center text-left text-[14px] leading-[18px] transition-colors whitespace-nowrap md:whitespace-normal",
                "border-b-2 md:border-b-0 md:border-l",
                isActive
                  ? "border-[var(--text-medium)] md:border-l-2 font-semibold text-[var(--text-high)]"
                  : "border-[var(--border-default)] font-medium text-[var(--text-medium)] hover:text-[var(--text-high)]",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col gap-[24px] w-full">
        {activeSubTab === "formulario-entrega" ? (
          <>
            {/* Section Title */}
            <div className="flex flex-col gap-[4px]">
              <h2 className="m-0 text-[18px] leading-[22px] font-semibold text-[var(--text-high)]">
                Formulario de entrega
              </h2>
              <p className="m-0 text-[14px] leading-[18px] text-[var(--text-medium)]">
                Configuraciones parametrizadas dentro de este módulo.
              </p>
            </div>

            {/* Card 1: Entrega */}
            <section
              aria-label="Entrega"
              className="border border-[var(--border-default)] rounded-[8px] overflow-hidden w-full"
            >
              <div className="border-b border-[var(--border-default)] h-[52px] px-[16px] flex items-center">
                <h3 className="m-0 text-[16px] leading-[20px] font-semibold text-[var(--text-high)]">
                  Entrega
                </h3>
              </div>

              <SettingRow
                title="Documento de identificación del receptor (ID)"
                description="Define si es obligatorio solicitar identificación al receptor."
                checked={delivery.idReceptor}
                onChange={(val) => onToggleDeliveryField("idReceptor", val)}
              />

              <SettingRow
                title="Nota de entrega obligatoria en “Otros”"
                description='Exige una nota de texto cuando el cartero elige "Otros" en Persona que recibe.'
                checked={delivery.notaOtros}
                onChange={(val) => onToggleDeliveryField("notaOtros", val)}
              />

              <SettingRow
                title="Código de verificación (OTP / pickup code)"
                description="Exige que el conductor solicite al receptor un código de verificación para confirmar la entrega."
                checked={delivery.otpCode}
                onChange={(val) => onToggleDeliveryField("otpCode", val)}
              />

              {/* Fotos de entrega (expandable parent row) */}
              <div className="border-b border-[var(--border-default)] p-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-[12px]">
                <div className="flex flex-col gap-[4px] flex-1 min-w-0">
                  <div className="flex items-center gap-[8px] flex-wrap">
                    <span className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
                      Fotos de entrega
                    </span>
                    {delivery.fotosEntregaEnabled && (
                      <span className="inline-flex items-center justify-center h-[24px] min-w-[24px] px-[8px] rounded-full bg-[var(--surface-secondary)] text-[14px] leading-[18px] font-medium text-[var(--text-medium)]">
                        {photos.length}/{MAX_DELIVERY_PHOTOS}
                      </span>
                    )}
                  </div>
                  <p className="m-0 text-[14px] leading-[18px] text-[var(--text-medium)]">
                    Exige evidencia fotográfica para confirmar la entrega. Elige qué fotos debe tomar el conductor.
                  </p>
                </div>

                <div className="flex items-center gap-[8px] shrink-0 self-end sm:self-center">
                  {delivery.fotosEntregaEnabled && (
                    <button
                      type="button"
                      disabled={maxPhotosReached}
                      onClick={onOpenAddPhoto}
                      title={
                        maxPhotosReached
                          ? "Límite máximo de 6 tipos de foto alcanzado"
                          : "Agregar tipo de foto de entrega"
                      }
                      className="go-focus h-[36px] px-[16px] rounded-[var(--radius-buttons)] bg-[var(--surface-paper)] border border-[var(--border-default)] enabled:hover:bg-[var(--surface-hover,#cbd5e133)] disabled:bg-transparent disabled:border-[var(--border-disabled,#cbd5e1)] disabled:text-[var(--text-disabled,#cbd5e1)] disabled:cursor-not-allowed text-[14px] leading-[18px] font-semibold text-[var(--text-high)] inline-flex items-center gap-[6px] transition-colors"
                    >
                      <Plus size={16} aria-hidden="true" />
                      <span>Agregar</span>
                    </button>
                  )}

                  <Switch
                    checked={delivery.fotosEntregaEnabled}
                    onChange={(val) =>
                      onToggleDeliveryField("fotosEntregaEnabled", val)
                    }
                    ariaLabel="Fotos de entrega"
                  />
                </div>
              </div>

              {/* Nested Photo Types */}
              {delivery.fotosEntregaEnabled &&
                photos.map((photo) => {
                  const summary = summarizeClientRules(photo.clientRules);

                  return (
                    <div
                      key={photo.id}
                      className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] pl-[24px] sm:pl-[32px] pr-[16px] py-[16px] flex items-start sm:items-center justify-between gap-[12px]"
                    >
                      <div className="flex flex-col gap-[6px] flex-1 min-w-0">
                        <div className="flex items-center gap-[8px] flex-wrap">
                          <span className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
                            {photo.title}
                          </span>
                        </div>

                        <div className="text-[14px] leading-[18px] text-[var(--text-medium)]">
                          {photo.description}
                        </div>

                        {/* Clear breakdown of Obligatoria vs Opcional clients */}
                        {(summary.requiredClients.length > 0 ||
                          summary.optionalClients.length > 0) && (
                          <div
                            className={[
                              "flex flex-wrap items-center gap-x-[16px] gap-y-[8px] pt-[2px]",
                              photo.builtIn && !photo.enabled
                                ? "opacity-55"
                                : "",
                            ].join(" ")}
                          >
                            {summary.requiredClients.length > 0 && (
                              <ClientChipGroup
                                label="Obligatoria:"
                                tone="warning"
                                clients={summary.requiredClients}
                                showAllLabel={
                                  summary.isAllClients &&
                                  summary.optionalClients.length === 0
                                }
                              />
                            )}

                            {summary.optionalClients.length > 0 && (
                              <ClientChipGroup
                                label="Opcional:"
                                tone="default"
                                clients={summary.optionalClients}
                                showAllLabel={
                                  summary.isAllClients &&
                                  summary.requiredClients.length === 0
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-[8px] shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenEditPhoto(photo)}
                          aria-label={`Configurar ${photo.title}`}
                          title={`Configurar ${photo.title}`}
                          className="go-focus w-[36px] h-[36px] rounded-[var(--radius-buttons)] bg-[var(--surface-paper)] border border-[var(--border-default)] hover:bg-[var(--surface-tertiary)] text-[var(--text-high)] inline-flex items-center justify-center transition-colors"
                        >
                          <Settings size={18} />
                        </button>

                        {photo.builtIn ? (
                          <Switch
                            checked={photo.enabled}
                            onChange={(val) =>
                              onTogglePhotoEnabled(photo.id, val)
                            }
                            ariaLabel={`Activar ${photo.title}`}
                          />
                        ) : (
                          <div className="w-[40px] flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => onDeletePhoto(photo.id)}
                              aria-label={`Eliminar ${photo.title}`}
                              title={`Eliminar ${photo.title}`}
                              className="go-focus w-[36px] h-[36px] rounded-[var(--radius-buttons)] bg-[var(--surface-paper)] border border-[var(--border-default)] hover:bg-[var(--error-background)] hover:border-[var(--error-border)] hover:text-[var(--error-text)] text-[var(--text-high)] inline-flex items-center justify-center transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

              <SettingRow
                title="Firma digital del receptor"
                description="Foto se piden fotos puntuales y firma se pide firma digital en pantalla."
                checked={delivery.firmaDigital}
                onChange={(val) => onToggleDeliveryField("firmaDigital", val)}
                isLast
              />
            </section>

            {/* Card 2: No entregado */}
            <section
              aria-label="No entregado"
              className="border border-[var(--border-default)] rounded-[8px] overflow-hidden w-full"
            >
              <div className="border-b border-[var(--border-default)] h-[72px] px-[16px] flex items-center">
                <h3 className="m-0 text-[18px] leading-[22px] font-semibold text-[var(--text-high)]">
                  No entregado
                </h3>
              </div>

              <SettingRow
                title="Motivo"
                description="Muestra el campo de motivo cuando el pedido no se pudo entregar."
                checked={notDelivered.motivo}
                onChange={(val) => onToggleNotDeliveredField("motivo", val)}
              />

              <SettingRow
                title="Detalle"
                description="Muestra el campo de detalle adicional sobre el motivo."
                checked={notDelivered.detalle}
                onChange={(val) => onToggleNotDeliveredField("detalle", val)}
              />

              <SettingRow
                title="POD no entregado"
                description="Qué fotos se exigen específicamente en un evento de no entrega."
                checked={notDelivered.podNoEntregado}
                onChange={(val) =>
                  onToggleNotDeliveredField("podNoEntregado", val)
                }
                isLast
              />
            </section>

            {/* Card 3: Impuestos y tasas */}
            <section
              aria-label="Impuestos y tasas"
              className="border border-[var(--border-default)] rounded-[8px] overflow-hidden w-full"
            >
              <div className="border-b border-[var(--border-default)] h-[72px] px-[16px] flex items-center justify-between gap-[12px]">
                <h3 className="m-0 text-[18px] leading-[22px] font-semibold text-[var(--text-high)]">
                  Impuestos y tasas
                </h3>
                <Switch
                  checked={taxesAndFees.enabled}
                  onChange={(val) => onToggleTaxesField("enabled", val)}
                  ariaLabel="Impuestos y tasas"
                />
              </div>

              <SettingRow
                title="Efectivo"
                description="Habilita efectivo como método de pago."
                checked={taxesAndFees.efectivo}
                disabled={!taxesAndFees.enabled}
                onChange={(val) => onToggleTaxesField("efectivo", val)}
              />

              <SettingRow
                title="Tarjeta"
                description="Habilita tarjeta como método de pago."
                checked={taxesAndFees.tarjeta}
                disabled={!taxesAndFees.enabled}
                onChange={(val) => onToggleTaxesField("tarjeta", val)}
              />

              <SettingRow
                title="Simpe"
                description="Habilita Simpe como método de pago."
                checked={taxesAndFees.simpe}
                disabled={!taxesAndFees.enabled}
                onChange={(val) => onToggleTaxesField("simpe", val)}
              />

              <SettingRow
                title="Comprobante de pago obligatorio"
                description="Exige comprobante de pago al confirmar la entrega (payment_receipt_required)."
                checked={taxesAndFees.comprobantePago}
                disabled={!taxesAndFees.enabled}
                onChange={(val) => onToggleTaxesField("comprobantePago", val)}
                isLast
              />
            </section>
          </>
        ) : (
          /* Planificación sub-tab */
          <>
            <div className="flex flex-col gap-[4px]">
              <h2 className="m-0 text-[18px] leading-[22px] font-semibold text-[var(--text-high)]">
                Planificación
              </h2>
              <p className="m-0 text-[14px] leading-[18px] text-[var(--text-medium)]">
                Parámetros de asignación de rutas, ventanas horarias y capacidad operativa.
              </p>
            </div>

            <section
              aria-label="Reglas de planificación"
              className="border border-[var(--border-default)] rounded-[8px] overflow-hidden w-full"
            >
              <div className="border-b border-[var(--border-default)] h-[52px] px-[16px] flex items-center">
                <h3 className="m-0 text-[16px] leading-[20px] font-semibold text-[var(--text-high)]">
                  Optimización de rutas
                </h3>
              </div>

              <SettingRow
                title="Asignación automática por zonas"
                description="Asigna pedidos automáticamente según las zonas configuradas para cada flota."
                checked={planning.autoAssignZones}
                onChange={(val) => onTogglePlanningField("autoAssignZones", val)}
              />

              <SettingRow
                title="Alertas de capacidad"
                description="Notifica cuando una ruta supera el volumen o peso máximo definido."
                checked={planning.capacityAlerts}
                onChange={(val) => onTogglePlanningField("capacityAlerts", val)}
              />

              <SettingRow
                title="Respetar ventanas horarias"
                description="Prioriza franjas de entrega comprometidas con el cliente al secuenciar paradas."
                checked={planning.respectTimeWindows}
                onChange={(val) =>
                  onTogglePlanningField("respectTimeWindows", val)
                }
              />

              <SettingRow
                title="Permitir reordenamiento al conductor"
                description="Habilita que el conductor modifique el orden sugerido de paradas desde la app."
                checked={planning.allowDriverResequence}
                onChange={(val) =>
                  onTogglePlanningField("allowDriverResequence", val)
                }
                isLast
              />
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function SettingRow({
  title,
  description,
  checked,
  onChange,
  disabled = false,
  isLast = false,
}) {
  return (
    <div
      className={[
        "p-[16px] min-h-[72px] flex items-center justify-between gap-[12px] transition-opacity",
        !isLast ? "border-b border-[var(--border-default)]" : "",
        disabled ? "opacity-50" : "",
      ].join(" ")}
    >
      <div className="flex flex-col gap-[4px] flex-1 min-w-0">
        <div className="text-[14px] leading-[18px] font-semibold text-[var(--text-high)]">
          {title}
        </div>
        <div className="text-[14px] leading-[18px] text-[var(--text-medium)]">
          {description}
        </div>
      </div>

      <Switch
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        ariaLabel={title}
      />
    </div>
  );
}

/** Group of client chips prefixed by a separate requirement label. */
function ClientChipGroup({ label, tone, clients, showAllLabel = false }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-[6px]">
      <span className="text-[13px] leading-[18px] font-medium text-[var(--text-medium,#3e5060)]">
        {label}
      </span>
      {showAllLabel ? (
        <DSChip tone={tone}>Todos los clientes</DSChip>
      ) : (
        clients.map((client) => (
          <DSChip key={client.id} tone={tone}>
            {client.name}
          </DSChip>
        ))
      )}
    </div>
  );
}

/** Soft Chip styled after DS-MA-Go-Backoffice (24px height, 100px radius, 14px/18px Medium). */
function DSChip({ tone = "default", children }) {
  const toneClass =
    tone === "warning"
      ? "bg-[var(--warning-background,#fff3e6)] text-[var(--warning-text,#cc6d02)]"
      : "bg-[var(--surface-tertiary,#e2e8f0)] text-[var(--text-medium,#3e5060)]";

  return (
    <span
      className={[
        "inline-flex items-center justify-center gap-[4px] h-[24px] min-w-[24px] px-[var(--spacing-1-5,6px)] py-[var(--spacing-1,4px)] rounded-[100px] text-[14px] leading-[18px] font-medium whitespace-nowrap",
        toneClass,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
