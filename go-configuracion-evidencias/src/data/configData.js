export const MAX_DELIVERY_PHOTOS = 6;

export const CLIENTS = [
  { id: "shein", name: "SHEIN" },
  { id: "shopee", name: "Shopee" },
  { id: "aliexpress", name: "AliExpress" },
  { id: "seko", name: "SEKO" },
  { id: "busca-libre-argentina", name: "Busca Libre Argentina" },
  { id: "yanwen", name: "Yanwen" },
  { id: "inflamoff", name: "Inflamoff" },
  { id: "alparamis", name: "Alparamis" },
  { id: "spring-gds", name: "Spring GDS" },
  { id: "ay-not-dead", name: "Ay Not Dead" },
  { id: "noc-noc", name: "Noc Noc" },
  { id: "openmall-cbt2", name: "OpenMall CBT2" },
  { id: "mailatinamerica-sa", name: "MAILATINAMERICA SA" },
  { id: "carbonwhite", name: "CarbonWhite" },
  { id: "yesstyle", name: "YesStyle" },
  { id: "emirati-perfumes", name: "Emirati Perfumes" },
  { id: "epost-global", name: "ePost Global" },
  { id: "libroide", name: "Libroide" },
  { id: "nika", name: "Nika" },
  { id: "simplifica", name: "Simplifica" },
  { id: "busca-libre", name: "Busca Libre" },
  { id: "ora-active", name: "Ora Active" },
  { id: "ato-ai-eighteen-labs-inc", name: "Ato AI - EIGHTEEN LABS, INC." },
  { id: "test-urbano-argentina", name: "TEST URBANO ARGENTINA" },
  { id: "smartbuyglasses", name: "SmartBuyGlasses" },
  { id: "my-atenta", name: "My Atenta" },
  { id: "revolve", name: "Revolve" },
  { id: "senydrop", name: "Senydrop" },
  { id: "openmall-shopify", name: "OPENMALL SHOPIFY" },
  { id: "rippa", name: "Rippa" },
  { id: "mercadolibre", name: "MercadoLibre" },
  { id: "colocar-courier-pickabox", name: "Colocar Courier - Pickabox" },
  { id: "far-logistics", name: "FAR Logistics" },
  { id: "anker-arg", name: "ANKER ARG" },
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
    applyScope: "all",
    allRequired: false,
    clientRules: {},
  },
  {
    id: "paquete",
    standardTypeId: "comprobante_entrega",
    title: "Paquete",
    description: "Evidencia del domicilio de entrega (soporte de entrega).",
    modalDescription: "Evidencia del domicilio de entrega.",
    enabled: false,
    builtIn: true,
    applyScope: "all",
    allRequired: false,
    clientRules: {},
  },
  {
    id: "otros",
    standardTypeId: "dni",
    title: "Otros",
    description: "Permite o exige fotos adicionales que el conductor considere necesarias.",
    modalDescription: "Permite o exige fotos adicionales que el conductor considere necesarias.",
    enabled: true,
    builtIn: true,
    applyScope: "all",
    allRequired: false,
    clientRules: {},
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
