/** Editable institutional texts, stored in site_content by key. */
export const ABOUT_KEYS = [
  { key: "about_history", label: "História do Centro Acadêmico" },
  { key: "about_mission", label: "Missão" },
  { key: "about_values", label: "Valores" },
  { key: "about_goals", label: "Objetivos" },
  { key: "about_info", label: "Informações institucionais" },
] as const;

export const CONTACT_KEYS = [
  { key: "contact_email", label: "E-mail" },
  { key: "contact_phone", label: "Telefone / WhatsApp" },
  { key: "contact_instagram", label: "Instagram (usuário, sem @)" },
  { key: "contact_address", label: "Endereço / sala" },
  { key: "contact_hours", label: "Horário de atendimento" },
] as const;

export const POST_CATEGORIES = ["Edital", "Comunicado", "Aviso da diretoria", "Oportunidade", "Informação importante"];
