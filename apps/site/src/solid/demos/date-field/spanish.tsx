import { DateField } from "@risinghq/ui/solid/date-field";

export default function Spanish() {
  return (
    <DateField
      label="Fecha de nacimiento"
      locale="es-PE"
      labels={{
        open: "Elegir fecha",
        previous: "Mes anterior",
        next: "Mes siguiente",
      }}
    />
  );
}
