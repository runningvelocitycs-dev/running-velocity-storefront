"use client";

import { useState } from "react";
import { formatIDR } from "@/lib/format";
import { regions } from "@/lib/regions";
import {
  couriers,
  getShippingZone,
  serviceLabel,
  shippingZones,
  type CourierId,
  type ServiceId,
} from "@/lib/shipping";

export function ShippingEstimator() {
  const [city, setCity] = useState("");
  const [courier, setCourier] = useState<CourierId>("jne");
  const [service, setService] = useState<ServiceId>("reguler");

  const zone = getShippingZone(city, "", "");
  const base = shippingZones[zone].prices[courier];
  const price = base + (service === "cepat" ? 5000 : 0);
  const eta =
    service === "cepat"
      ? couriers.find((item) => item.id === courier)?.etaCepat
      : couriers.find((item) => item.id === courier)?.etaReguler;

  return (
    <section className="rv-estimator">
      <div className="rv-estimator-head">
        <strong>Cek ongkir</strong>
        <span>Estimasi sebelum checkout</span>
      </div>
      <div className="rv-estimator-fields">
        <label>
          Kota / kecamatan tujuan
          <input
            list="rv-shipping-cities"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Contoh: Cimahi Utara, Bandung"
          />
          <datalist id="rv-shipping-cities">
            {regions.map((region) => (
              <option key={region} value={region} />
            ))}
          </datalist>
        </label>
        <label>
          Kurir
          <select
            value={courier}
            onChange={(event) => setCourier(event.target.value as CourierId)}
          >
            {couriers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Layanan
          <select
            value={service}
            onChange={(event) => setService(event.target.value as ServiceId)}
          >
            <option value="reguler">Reguler</option>
            <option value="cepat">Cepat (+ Rp5.000)</option>
          </select>
        </label>
      </div>
      <div className="rv-estimator-result">
        <div>
          <span>{shippingZones[zone].label} · {serviceLabel[service]}</span>
          <strong>{formatIDR(price)}</strong>
        </div>
        <small>
          Estimasi {eta} · member hemat 50%, member dengan review disetujui gratis 100%.
        </small>
      </div>
    </section>
  );
}
