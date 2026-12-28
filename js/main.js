(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Reveal suave (com fallback: sem IntersectionObserver, mostra tudo) ---- */
  var alvos = document.querySelectorAll(".reveal");
  if (reduzMovimento || !("IntersectionObserver" in window)) {
    alvos.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("is-visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach(function (el) { observador.observe(el); });
  }

  /* ---- Status aberto / fechado ----
     Seg–sex 9h–18h · Sáb 9h–14h. Domingo não consta na ficha: sem afirmar abertura. */
  function statusAtual(agora) {
    var dia = agora.getDay(); // 0 domingo ... 6 sábado
    var minutos = agora.getHours() * 60 + agora.getMinutes();
    var abre = 9 * 60;
    var fecha = null;
    if (dia >= 1 && dia <= 5) fecha = 18 * 60;
    else if (dia === 6) fecha = 14 * 60;

    if (fecha !== null && minutos >= abre && minutos < fecha) {
      var horaFecha = fecha === 18 * 60 ? "18h" : "14h";
      return { aberto: true, texto: "Aberto agora · fecha às " + horaFecha };
    }
    if (fecha !== null && minutos < abre) {
      return { aberto: false, texto: "Fechado agora · abre hoje às 9h" };
    }
    if (dia === 5 || dia === 6) {
      return { aberto: false, texto: "Fechado agora · seg–sex 9h–18h, sáb 9h–14h" };
    }
    return { aberto: false, texto: "Fechado agora · abre amanhã às 9h" };
  }

  function atualizarStatus() {
    var status = statusAtual(new Date());
    ["status-horario", "status-contato"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = status.texto + " · Seg–sex 9h–18h · Sáb 9h–14h";
      var ponto = el.parentElement
        ? el.parentElement.querySelector(".status-dot")
        : null;
      if (ponto) {
        ponto.classList.toggle("is-open", status.aberto);
        ponto.classList.toggle("is-closed", !status.aberto);
      }
    });
  }

  atualizarStatus();
  window.setInterval(atualizarStatus, 60000);
})();
