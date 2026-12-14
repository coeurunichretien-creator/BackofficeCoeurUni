"use client";
import { useApi } from "./api";

/** Réglages de la plateforme (listes, pays, frais…), pour remplir les menus des formulaires. */
export function useSettings() {
  const { data } = useApi<{ values: any; defaults: any }>("/settings");
  return data?.values ?? null;
}
