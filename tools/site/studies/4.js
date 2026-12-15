mountStudy(({all,find,set,t}) => () => {
  const inputs = all("input");
  const [n, output, hit, trim, runs] = inputs.map(i => i.valueAsNumber);
  const invalid = inputs.some(i => !i.validity.valid) || hit > n || trim > n;
  const bills = [2*n, 2*(n-hit)+.5*hit, 2*(n-trim)].map(input => (input + 8*output)*runs/1e6);
  all(".meter i").forEach((bar,i) => {
    bar.style.width = (invalid || !bills[0] ? 0 : 100*bills[i]/bills[0]) + "%";
    all(".value")[i].textContent = invalid ? "—" : "$" + bills[i].toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  });
  if (invalid) return set(".result",t("Enter whole counts from 0 to 1 billion. Neither the cached nor removed count can exceed total input.","Usa cifras enteras de 0 a mil millones. La cantidad en caché o eliminada no puede superar la entrada."), false);
  find(".result").removeAttribute("data-good");
  set(".result",t("Cached bill","Costo con caché")+" = ("+(n-hit)+" × 2 + "+hit+" × 0.50 + "+output+" × 8) × "+runs+" ÷ 1,000,000. "+
    t("Input tokens per run with caching vs. shortening", "Tokens de entrada por ejecución con caché y con recorte")+" · "+n+" → "+(n-trim)+".");
});
