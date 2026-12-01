export type Role = "agency_manager" | "agency_employee" | "client" | "business_owner" | "brand_manager" | "creator" | "subscriber";
export const ROLE_LABELS: Record<Role | "super_admin", string> = {
  super_admin: "Super Admin", agency_manager: "Agency Manager", agency_employee: "Agency Employee", client: "Client",
  business_owner: "Business Owner", brand_manager: "Brand Manager", creator: "Creator", subscriber: "Subscriber",
};
export type Perm = "studio.use" | "brands.manage" | "billing.manage" | "team.manage" | "crm.manage" | "leads.manage" | "approvals.decide" | "analytics.view" | "ads.manage" | "portal.view" | "data.export";
const OWNER: Perm[] = ["studio.use", "brands.manage", "billing.manage", "team.manage", "crm.manage", "leads.manage", "approvals.decide", "analytics.view", "ads.manage", "data.export"];
export const ROLE_PERMS: Record<Role, Perm[]> = {
  agency_manager: OWNER,
  agency_employee: ["studio.use", "brands.manage", "crm.manage", "leads.manage", "analytics.view", "data.export"],
  client: ["portal.view", "approvals.decide", "data.export"],
  business_owner: OWNER,
  subscriber: OWNER,
  brand_manager: ["studio.use", "brands.manage", "approvals.decide", "analytics.view", "ads.manage", "data.export"],
  creator: ["studio.use", "data.export"],
};
export const ASSIGNABLE_ROLES: Role[] = ["agency_manager", "agency_employee", "client", "business_owner", "brand_manager", "creator", "subscriber"];
export const can = (role: Role | null | undefined, perm: Perm, superAdmin = false) => superAdmin || (!!role && ROLE_PERMS[role]?.includes(perm));
