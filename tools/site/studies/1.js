mountStudy(({find, field, set, t}) => () => {
  const scope = +field('scope').value;
  const unattended = +field('start').value;
  const point = find('.map-grid i');
  point.style.left = (scope * 42 + 8) + '%';
  point.style.top = unattended ? '21%' : '79%';
  const subject = [t("One file", "Un archivo"), t("One project", "Un proyecto"), t("All projects", "Todos los proyectos")][scope];
  const run = unattended ? t("scheduled", "ejecución automática") : t("confirmation required", "requiere confirmación");
  const guard = scope
    ? t("The report needs one file. Narrow the read permission even if someone approves each run.", "El reporte requiere un solo archivo. Limita la lectura aunque alguien apruebe cada ejecución.")
    : unattended
      ? t("Stop and alert the owner if Friday’s file is missing. The script has no permission to look elsewhere.", "Detén el proceso y avisa si falta el archivo del viernes. El script no tiene permiso para buscarlo en otro lugar.")
      : t("Now schedule the run. Watch which coordinate changes.", "Ahora programa la ejecución. Observa qué coordenada cambia.");
  set(".result", subject + " · " + run + ". " + guard);
});
