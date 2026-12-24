import AddressesClient from "@/components/modules/customer/AddressesClient";
import { getMyAddresses } from "@/services/address/address.services";

export default async function CustomerAddressesPage() {
  const res = await getMyAddresses();
  return <AddressesClient addresses={res?.data || []} />;
}
