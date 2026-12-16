mountStudy(({field,t,set}) => () => {
  const elapsed = Number(field("elapsed").value);
  const stamp = Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0");
  const fresh = elapsed < 300;
  const read = field("request").value === "1";
  const closed = elapsed >= 120;
  set(".value", stamp);
  field("elapsed").setAttribute("aria-valuetext",stamp);
  set("[data-list]", fresh ? t("Reuse","Reutilizar") + " · " + (300-elapsed) + " s" : t("Fetch again","Volver a pedir"));
  set("[data-call]", read ? t("Authorized lookup","Consulta autorizada") : t("No new call","Sin nueva llamada"));
  const status = read && closed ? t("Closed","Cerrado") : t("Open","Abierto");
  set("[data-record]", status + " · " + (read ? stamp : "0:00"), read || elapsed === 0);
  set(".result", !elapsed ? t("The initial lookup confirms an open ticket.", "La consulta inicial confirma que el ticket está abierto.") :
    !read ? t("The client can only quote the 0:00 observation. The list contains no ticket data.", "El cliente solo puede citar el dato inicial. La lista no contiene datos del ticket.") :
      closed ? t("The lookup confirms the closure. The two tool names stayed the same.", "La consulta confirma el cierre. Los nombres de las dos herramientas siguen iguales.") :
        t("This lookup precedes the closure. Move to 2:00 and read the record again.", "Esta consulta precede al cierre. Avanza a 2:00 y vuelve a leer el registro."), read || elapsed === 0);
});
