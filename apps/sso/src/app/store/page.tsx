import React from "react";
import { StoreClient } from "./StoreClient";

export const metadata = {
  title: "Uygulama Mağazası • XIVIZLEY Hub",
  description:
    "115+ küratörlü homelab Docker uygulaması, 1-tıkla kurulum ve Compose desteği.",
};

export default async function StorePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; services?: string | string[] }>;
}) {
  const params = await searchParams;
  const selection = typeof params.services === "string" ? params.services : "";
  const services = Array.from(new Set(selection.split(",").filter(id => /^[a-z0-9][a-z0-9-]{0,79}$/.test(id))));
  return <StoreClient initialAppId={params?.id} architectServices={services} />;
}
