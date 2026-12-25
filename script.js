const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
        const terbuka = navMenu.classList.toggle("terbuka");
        navMenu.classList.toggle("active", terbuka);
        menuToggle.setAttribute("aria-expanded", terbuka ? "true" : "false");
        menuToggle.setAttribute("aria-label", terbuka ? "Tutup menu" : "Buka menu");
    });
}
