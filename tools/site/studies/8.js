mountStudy(({t, field, set}) => {
  const reviewed = field("review");
  const candidate = field("candidate");
  candidate.oninput = () => { reviewed.checked = false; };
  const board = t("Steering board","Comité directivo");
  const missing = t("Unspecified","Sin especificar");
  const cases = [
    [t("Friday","Viernes"),board],
    [t("Thursday","Jueves"),board],
    [t("Friday","Viernes"),null]
  ];
  function recipient(mode, source) {
    return source ?? (mode === "copy" ? board : missing);
  }
  return () => {
    const [day, to] = cases[Number(field("memo").value)];
    for (const mode of ["copy","source"]) {
      const row = '[data-draft="' + mode + '"] ';
      const answer = recipient(mode,to);
      const correct = answer === (to ?? missing);
      set(row + "[data-day]", day);
      set(row + "[data-to]", answer, correct);
      set(row + "[data-check]", correct ? t("Pass","Pasa") : t("Unsupported","Sin sustento"), correct);
    }
    const version = candidate.value === "0" ? "copy" : "source";
    const n = cases.filter(([,source]) => recipient(version, source) === (source ?? missing)).length;
    const pass = n === cases.length;
    const note = !pass ? t("Hold. Inspect the case with no recipient.", "En espera. Examina el caso sin destinatario.") :
      reviewed.checked ? t("Ready to file B with the reviewer’s name and test cases.", "Guarda B con el nombre de quien revisó y las pruebas.") :
        t("Hold for a second reviewer.", "Falta la revisión de otra persona.");
    set(".result", t("All cases","Todas las pruebas") + " · " + n + "/3. " + note, pass && reviewed.checked);
  };
});
