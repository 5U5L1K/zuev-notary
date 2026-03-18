import { useEffect, useState } from "react";
import { Outlet, useLoaderData } from "react-router-dom";
import { supabase } from "./supabaseClient";

export default function AppLayout() {
  const initialData = useLoaderData();
  const [session, setSession] = useState(initialData.session ?? null);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return <Outlet context={{ session }} />;
}
