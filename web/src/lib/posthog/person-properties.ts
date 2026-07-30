export type GlobyUser = {
  _id: string;
  email?: string;
  fullName?: string;
  companyName?: string;
  roles?: string[];
  supplierProfiles?: { _id: string }[];
  country?: string;
  createdAt?: string;
  companyData?: {
    statistics?: {
      rfq?: { created?: number };
    };
  };
};

const SELLER_ROLE = "supplier";

export type PersonProperties = Record<string, string | number | boolean>;

export function getPersonProperties(user: GlobyUser): PersonProperties {
  const properties: Record<string, string | number | boolean | undefined> = {
    email: user.email,
    name: user.fullName,
    user_name: user.fullName,
    user_email: user.email,
    account_id: user._id,
    company_name: user.companyName,
    is_company_supplier: user.roles?.includes(SELLER_ROLE) ?? false,
    supplier_company_id: user.supplierProfiles?.[0]?._id,
    country: user.country,
    registration_date: user.createdAt,
    rfq_count: user.companyData?.statistics?.rfq?.created,
  };

  return Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== undefined && value !== ""),
  ) as PersonProperties;
}
