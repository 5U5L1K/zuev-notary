import { redirect } from "react-router-dom";
import { supabase } from "./supabaseClient";
import { getCurrentSession } from "./auth";

export async function rootLoader() {
  const session = await getCurrentSession();
  return { session };
}

export async function protectedLoader() {
  const session = await getCurrentSession();

  if (!session) {
    throw redirect("/login");
  }

  return null;
}

export async function clientsLoader() {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return { clients: data || [] };
}

export async function servicesLoader() {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return { services: data || [] };
}

export async function discountsLoader() {
  const { data, error } = await supabase
    .from("discounts")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return { discounts: data || [] };
}

export async function dealsLoader() {
  const { data, error } = await supabase
    .from("deals")
    .select(
      `
      id,
      deal_date,
      description,
      total_amount,
      total_discount,
      final_amount,
      commission,
      clients(name)
    `,
    )
    .order("id", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return { deals: data || [] };
}

export async function createDealLoader() {
  const [
    { data: clients, error: clientsError },
    { data: services, error: servicesError },
    { data: discounts, error: discountsError },
  ] = await Promise.all([
    supabase.from("clients").select("*").order("id", { ascending: true }),
    supabase.from("services").select("*").order("id", { ascending: true }),
    supabase.from("discounts").select("*").order("id", { ascending: true }),
  ]);

  if (clientsError) {
    throw new Error(clientsError.message);
  }

  if (servicesError) {
    throw new Error(servicesError.message);
  }

  if (discountsError) {
    throw new Error(discountsError.message);
  }

  return {
    clients: clients || [],
    services: services || [],
    discounts: discounts || [],
  };
}

export async function reportsLoader() {
  const { data, error } = await supabase
    .from("deals")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return { deals: data || [] };
}
