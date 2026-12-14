import { Crown, SealCheck, Warning } from "@phosphor-icons/react";
import { Badge } from "./ui";

export const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "danger" | "neutral" }> = {
  ACTIVE: { label: "Actif", tone: "ok" }, SUSPENDED: { label: "Suspendu", tone: "warn" }, BANNED: { label: "Fermé", tone: "danger" }, DELETED: { label: "Supprimé", tone: "neutral" },
};
export const UserStatus = ({ status }: { status: string }) => <Badge tone={STATUS[status]?.tone}>{STATUS[status]?.label ?? status}</Badge>;
export const Premium = () => <Badge tone="gold"><Crown size={12} weight="fill" />Premium</Badge>;
export const Certified = () => <Badge tone="brand"><SealCheck size={13} weight="fill" />Certifié</Badge>;
export const Flagged = () => <Badge tone="warn"><Warning size={12} weight="fill" />À surveiller</Badge>;
export const CONTENT: Record<string, { label: string; tone: "ok" | "warn" | "danger" | "neutral" }> = { VISIBLE: { label: "En ligne", tone: "ok" }, HIDDEN: { label: "Masqué", tone: "warn" }, REMOVED: { label: "Retiré", tone: "danger" }, PENDING: { label: "En attente", tone: "warn" }, PUBLISHED: { label: "Publié", tone: "ok" }, REJECTED: { label: "Refusé", tone: "danger" }, CANCELLED: { label: "Annulé", tone: "neutral" } };
export const ContentStatus = ({ status }: { status: string }) => <Badge tone={CONTENT[status]?.tone}>{CONTENT[status]?.label ?? status}</Badge>;
export const TARGET: Record<string, string> = { USER: "Profil", POST: "Publication", COMMENT: "Commentaire", STORY: "Story", PRAYER: "Intention de prière", MESSAGE: "Message privé", EVENT: "Événement" };
export const PAY_STATUS: Record<string, { label: string; tone: "ok" | "warn" | "danger" | "neutral" }> = { SUCCEEDED: { label: "Payé", tone: "ok" }, PENDING: { label: "En attente", tone: "warn" }, FAILED: { label: "Échoué", tone: "danger" }, REFUNDED: { label: "Remboursé", tone: "neutral" } };
export const PAY_KIND: Record<string, string> = { PREMIUM: "Premium", PRO: "Pro", BOOST: "Boost", FEATURE: "Mise à la une", TICKET: "Billet" };
export const DOC: Record<string, string> = { cni: "Carte d'identité", passeport: "Passeport", permis: "Permis de conduire" };
