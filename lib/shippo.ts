import { Shippo } from "shippo";

if (!process.env.SHIPPO_API_KEY) {
  throw new Error("SHIPPO_API_KEY is not defined in environment variables");
}

export const shippo = new Shippo({
  apiKeyHeader: process.env.SHIPPO_API_KEY,
});

// Warehouse address (from address for all shipments)
export const WAREHOUSE_ADDRESS = {
  name: "Shawn Ippotle",
  company: "Shippo",
  street1: "215 Clayton St.",
  city: "San Francisco",
  state: "CA",
  zip: "94117",
  country: "US",
  phone: "+1 555 341 9393",
  email: "shippotle@shippo.com",
};
