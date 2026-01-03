let jobId = null;
let pollInterval = null;

async function upload() {
  const fileInput = document.getElementById("audioFile");
  if (!fileInput.files.length) {
    alert("Please select an audio file");
    return;
  }

  const formData = new FormData();
  formData.append("audio", fileInput.files[0]);

  document.getElementById("status").innerText = "Uploading...";
  document.getElementById("result").classList.add("hidden");

  const res = await fetch("/upload", {
    method: "POST",
    body: formData,
  });

  const text = await res.text();
  jobId = text.split("Job ID: ")[1];

  document.getElementById("status").innerText = "Processing...";
  pollInterval = setInterval(checkStatus, 2000);
}

async function checkStatus() {
  const res = await fetch(`/job/${jobId}`);
  const data = await res.json();

  if (data.status === "processing") {
    document.getElementById("status").innerText = "Processing...";
    return;
  }

  if (data.status === "completed") {
    clearInterval(pollInterval);
    document.getElementById("status").innerText = "Completed ✅";
    renderResult(data.result);
  }
}

function renderResult(result) {
  document.getElementById("result").classList.remove("hidden");

  const summaryEl = document.getElementById("summary");
  summaryEl.innerHTML = "";
  result.summary.forEach((item) => {
    const li = document.createElement("li");
    li.innerText = item;
    summaryEl.appendChild(li);
  });

  const termsEl = document.getElementById("terms");
  termsEl.innerHTML = "";
  result.keyTerms.forEach((t) => {
    const li = document.createElement("li");
    li.innerText = `${t.term} — ${t.definition}`;
    termsEl.appendChild(li);
  });

  const mcqsEl = document.getElementById("mcqs");
  mcqsEl.innerHTML = "";
  result.mcqs.forEach((q, i) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <strong>${i + 1}. ${q.question}</strong><br>
      ${q.options.map((o) => `• ${o}`).join("<br>")}
    `;
    mcqsEl.appendChild(div);
  });
}
