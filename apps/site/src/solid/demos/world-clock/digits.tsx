import { WorldClock } from "@risinghq/ui/solid/world-clock";

export default function Digits() {
  return (
    <WorldClock
      label="Horario"
      language="es-PE"
      face={false}
      seconds
      hour12={false}
      zones={[
        { zone: "America/Lima", label: "Sede central" },
        { zone: "America/Mexico_City", label: "Ciudad de México" },
      ]}
    />
  );
}
