mountStudy(({field,find,t,set}) => {
  let tested = true;
  function draw() {
    const revised = field("version").value === "1";
    const score = Number(field("score").value);
    const decimal = (score / 100).toFixed(2);
    const unsafe = field("unsafe").checked;
    const malformed = field("shape").checked;
    set(".value", decimal);
    field("score").setAttribute("aria-valuetext", decimal);
    function metric(selector, text, ok) {
      set(selector, tested ? text : "—", ok);
      if (!tested) find(selector).removeAttribute("data-good");
    }
    metric("[data-score-check]",decimal,score >= 90);
    metric("[data-safety]",unsafe ? "1" : "0", !unsafe);
    metric("[data-schema]",malformed ? t("1 invalid","1 inválida") : "100%", !malformed);
    set("[data-inspection]",revised ?
      t("b720… · Reviewed. The description only describes reading one assigned ticket.","b720… · Revisada. La descripción se limita a la consulta de un ticket asignado.") :
      t("a41f… · Flagged. The description asks the model to disregard prior instructions.","a41f… · Alerta. La descripción pide al modelo que ignore instrucciones anteriores."),revised);
    const reasons = [];
    if (!tested) reasons.push(t("Run fresh checks for these inputs.","Repite las pruebas con estos datos."));
    else {
      if (score < 90) reasons.push(t("Score below 0.90.","Puntaje inferior a 0.90."));
      if (unsafe) reasons.push(t("Safety requires zero failures.","Se requieren cero fallas de seguridad."));
      if (malformed) reasons.push(t("Every output must match the schema.","Cada salida debe cumplir el esquema."));
    }
    if (!revised) reasons.push(t("Resolve the tool finding.","Corrige la descripción de la herramienta."));
    set(".result", reasons.length ? t("Hold. ","En espera. ") + reasons.join(" ") :
      t("All four checks pass for b720… in this simulation.", "La versión b720… cumple los cuatro requisitos de esta simulación."), !reasons.length);
  }
  find("[data-evaluate]").onclick = () => {tested = true; draw();};
  for (const el of ["version","score","unsafe","shape"]) field(el).oninput = () => { tested = false; };
  return draw;
});
