window.renderProgress = function() {
    const stats = getStats();
    const { pending, completed, lapsed, total } = stats;

    document.querySelector(".js-pending").textContent = pending;
    document.querySelector(".js-completed").textContent = completed;
    document.querySelector(".js-lapsed").textContent = lapsed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
const rateEl = document.querySelector(".js-rate");
if (rateEl) {
    rateEl.textContent = completionRate + "%";
}
    const totalDisplay = document.querySelector(".js-total-count");
    if (totalDisplay) totalDisplay.textContent = total;

    const pie = document.querySelector(".js-pie");

    if (total === 0) {
        pie.style.background = "#f1f5f9"; 
        return;
    }

    const c = (completed / total) * 100;
    const p = (pending / total) * 100;

    pie.style.background = `
        conic-gradient(
            #16a34a 0% ${c}%,
            #f59e0b ${c}% ${c + p}%,
            #ef4444 ${c + p}% 100%
        )
    `;
}