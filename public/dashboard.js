fetch("/api/reports")
  .then((res) => res.json())
  .then((data) => {
    const total = data.length;
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weekly = data.filter((report) => new Date(report.time) >= oneWeekAgo);
    const latest = data.length > 0 ? new Date(data[data.length - 1].time).toLocaleString() : "-";

    document.getElementById("totalCount").textContent = total;
    document.getElementById("weekCount").textContent = weekly.length;
    document.getElementById("latestViolation").textContent = latest;

    const container = document.getElementById("reportContainer");
    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = `<p class="no-data">No reports available</p>`;
      return;
    }

    data.slice(-200).reverse().forEach((report, i) => {
      const div = document.createElement("div");
      div.className = "report-card";

      const formattedTime = new Date(report.time).toLocaleString("en-US", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });

      div.textContent = `${formattedTime}`;
      container.appendChild(div);
    });
  })
  .catch((err) => {
    console.error("Error:", err);
    document.getElementById("reportContainer").innerHTML = `
      <p class="no-data">Failed to load reports</p>
    `;
  });
