export const MAX_DELIVERY_PHOTOS = 6;

export const CLIENTS = [
  { id: "shein", name: "Shein", short: "SH" },
  { id: "amazon", name: "Amazon", short: "AZ" },
  { id: "aliexpress", name: "Aliexpress", short: "AX" },
  { id: "walmart", name: "Walmart", short: "WM" },
  { id: "mercadolibre", name: "Mercado Libre", short: "ML" },
  { id: "temu", name: "Temu", short: "TM" },
  { id: "falabella", name: "Falabella", short: "FB" },
  { id: "zara", name: "Zara", short: "ZR" },
];

export const PHOTO_TYPE_CATALOG = [
  {
    typeId: "dni",
    optionLabel: "Documento (DNI)",
    title: "Foto de documento (DNI)",
    description: "Validación adicional del documento del receptor.",
  },
  {
    typeId: "remito",
    optionLabel: "Remito",
    title: "Remito",
    description: "Fotografía del remito firmado al momento de la entrega.",
  },
  {
    typeId: "sello_recepcion",
    optionLabel: "Sello de recepción",
    title: "Sello de recepción",
    description: "Evidencia del sello de recepción en el comprobante.",
  },
  {
    typeId: "comprobante_entrega",
    optionLabel: "Comprobante de entrega",
    title: "Comprobante de entrega",
    description: "Soporte documental de entrega completada.",
  },
  {
    typeId: "guia_etiqueta",
    optionLabel: "Guía / Etiqueta",
    title: "Guía / Etiqueta",
    description: "Fotografía legible de la guía o etiqueta del envío.",
  },
  {
    typeId: "mercaderia_abierta",
    optionLabel: "Mercadería abierta",
    title: "Mercadería abierta",
    description: "Registro visual del estado de la mercadería abierta.",
  },
];

export function buildUniformClientRules(level = "optional", clientIds = null) {
  const ids = clientIds ?? CLIENTS.map((c) => c.id);
  const rules = {};
  for (const id of ids) {
    rules[id] = level;
  }
  return rules;
}

export const INITIAL_BUILT_IN_PHOTOS = [
  {
    id: "domicilio",
    standardTypeId: "dni",
    title: "Domicilio",
    description: "Evidencia del paquete en el punto de entrega.",
    modalDescription: "Evidencia del paquete en el punto de entrega.",
    enabled: true,
    builtIn: true,
    clientRules: { shein: "optional", amazon: "optional" },
  },
  {
    id: "paquete",
    standardTypeId: "comprobante_entrega",
    title: "Paquete",
    description: "Evidencia del domicilio de entrega (soporte de entrega).",
    modalDescription: "Evidencia del domicilio de entrega.",
    enabled: false,
    builtIn: true,
    clientRules: { walmart: "optional" },
  },
  {
    id: "otros",
    standardTypeId: "dni",
    title: "Otros",
    description: "Permite o exige fotos adicionales que el conductor considere necesarias.",
    modalDescription: "Permite o exige fotos adicionales que el conductor considere necesarias.",
    enabled: true,
    builtIn: true,
    clientRules: { shein: "optional", aliexpress: "optional" },
  },
];

export const INITIAL_CONFIG = {
  delivery: {
    idReceptor: true,
    notaOtros: true,
    otpCode: false,
    fotosEntregaEnabled: false,
    firmaDigital: false,
  },
  photos: INITIAL_BUILT_IN_PHOTOS,
  notDelivered: {
    motivo: true,
    detalle: true,
    podNoEntregado: false,
  },
  taxesAndFees: {
    enabled: true,
    efectivo: true,
    tarjeta: true,
    simpe: false,
    comprobantePago: false,
  },
  planning: {
    autoAssignZones: true,
    capacityAlerts: true,
    respectTimeWindows: true,
    allowDriverResequence: false,
  },
};

export const TOP_TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "documentos", label: "Documentos" },
  { id: "roles", label: "Roles y permisos" },
  { id: "modulos", label: "Módulos" },
];

export const MODULE_SUBTABS = [
  { id: "formulario-entrega", label: "Formulario de entrega" },
  { id: "planificacion", label: "Planificación" },
];

export function summarizeClientRules(clientRules = {}) {
  const requiredClients = [];
  const optionalClients = [];

  for (const client of CLIENTS) {
    const level = clientRules[client.id];
    if (level === "required") {
      requiredClients.push(client);
    } else if (level === "optional") {
      optionalClients.push(client);
    }
  }

  const totalActive = requiredClients.length + optionalClients.length;
  const isAllClients = totalActive === CLIENTS.length;

  let mode = "none";
  if (totalActive > 0) {
    if (requiredClients.length > 0 && optionalClients.length > 0) {
      mode = "mixed";
    } else if (requiredClients.length > 0) {
      mode = "all-required";
    } else {
      mode = "all-optional";
    }
  }

  return {
    requiredClients,
    optionalClients,
    totalActive,
    isAllClients,
    mode,
  };
}

export function formatClientListText(clients, isAllSelected = false) {
  if (isAllSelected && clients.length === CLIENTS.length) {
    return "Todos los clientes";
  }
  if (clients.length === 0) return "Ninguno";
  return clients.map((c) => c.name).join(", ");
}

export function areClientRulesEqual(a = {}, b = {}) {
  for (const client of CLIENTS) {
    if ((a[client.id] || null) !== (b[client.id] || null)) {
      return false;
    }
  }
  return true;
}
