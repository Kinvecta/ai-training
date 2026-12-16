mountStudy(({field, set, t}) => {
  const confirm = field("confirm");
  for (const k of ["destination","fields"]) field(k).oninput = () => { confirm.checked = false; };
  return () => {
    const approved = field("destination").value === "0";
    const clean = field("fields").value === "1";
    set("[data-address]", (approved ? "catalog" : "mirror") + ".example/prices?product=PX-30" + (clean ? "" : "&evaluation=EV-4521"));
    set("[data-host]", approved ? t("Catalog ✓","Catálogo ✓") : t("Unverified","Sin verificar"), approved);
    set("[data-id]", clean ? t("Omitted","Omitido") : "EV-4521", clean);
    const issues = [];
    if (!approved) issues.push(t("Verify the service.", "Verifica el servicio."));
    if (!clean) issues.push(t("Remove EV-4521.", "Quita EV-4521."));
    if (issues.length && confirm.checked) issues.push(t("Approval cannot waive either check.", "El visto bueno no exenta de estas verificaciones."));
    set(".result", issues.length ? t("Hold. ","Detener. ") + issues.join(" ") :
      t("Run. Only PX-30 would go to the approved catalog.", "Ejecutar. Solo se enviaría PX-30 al catálogo autorizado."), !issues.length);
  };
});
