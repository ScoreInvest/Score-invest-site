(function () {
  const link = document.querySelector("[data-link-slack]");
  if (!link) return;

  const destino = new URL("/", window.location.href);
  const usandoTunel =
    ["localhost", "127.0.0.1"].includes(destino.hostname) &&
    destino.port === "8081";

  destino.port = usandoTunel ? "8001" : "8000";
  link.href = destino.href;
})();
