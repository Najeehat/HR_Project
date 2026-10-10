const ANNUAL = 20;   // annual leave entitlement (days)
const MEDICAL = 10;  // medical/sick leave entitlement (days)

// [type, from, to, days, status]
const employees = [
  { name: "Tunde James", requests: [["Sick Leave","12/07/2026","18/07/2026",6,"Pending"],["Annual Leave","03/03/2026","09/03/2026",5,"Approved"],["Sick Leave","14/01/2026","16/01/2026",3,"Approved"]] },
  { name: "Amaka Obi", requests: [["Annual Leave","01/08/2026","12/08/2026",10,"Pending"],["Sick Leave","05/02/2026","06/02/2026",2,"Approved"]] },
  { name: "Fatima Bello", requests: [["Sick Leave","20/07/2026","22/07/2026",3,"Pending"],["Annual Leave","10/04/2026","16/04/2026",5,"Approved"]] },
  { name: "Chidi Okafor", requests: [["Annual Leave","15/06/2026","26/06/2026",10,"Approved"],["Sick Leave","02/05/2026","03/05/2026",2,"Approved"]] },
  { name: "Ngozi Eze", requests: [["Sick Leave","09/09/2026","11/09/2026",3,"Rejected"],["Annual Leave","11/05/2026","15/05/2026",5,"Approved"]] }
];

const $ = id => document.getElementById(id);
const initials = n => n.split(" ").map(w => w[0]).join("");
const used = (e, type) => e.requests
  .filter(r => r[4] === "Approved" && (!type || r[0] === type))
  .reduce((sum, r) => sum + r[3], 0);

function showList() {
  $("list").hidden = false;
  $("detail").hidden = true;
  $("rows").innerHTML = employees.flatMap((e, i) =>
    e.requests.map(r => `
      <div class="row" data-emp="${i}">
        <div class="av">${initials(e.name)}</div>
        <span>${e.name}</span><span>${r[0]}</span><span>${r[3]} Days</span>
        <span class="st ${r[4]}">${r[4]}</span>
        <button class="view">view</button>
      </div>`)).join("");
}

function showDetail(i) {
  const e = employees[i];
  const annual = ANNUAL - used(e, "Annual Leave");
  const medical = MEDICAL - used(e, "Sick Leave");
  $("list").hidden = true;
  $("detail").hidden = false;
  $("ttl").textContent = `Leave balance (${e.name.split(" ")[0]})`;
  $("cards").innerHTML = [
    ["Annual Leave", annual],
    ["Medical Leave", medical],
    ["Total Leave Used", used(e)],
    ["Unused Leave", annual + medical]
  ].map(c => `<div class="c"><small>${c[0]}</small><b>${c[1]} Days</b></div>`).join("");
  $("hist").innerHTML = e.requests.map((r, j) => `
    <tr>
      <td>${r[0]}</td><td>${r[1]}-${r[2]}</td><td>${r[3]} Days</td>
      <td><span class="badge st ${r[4]}">${r[4]}</span></td>
      <td>${r[4] === "Pending"
        ? `<button class="ic ok" title="Approve" data-emp="${i}" data-req="${j}" data-act="Approved">✔</button>
           <button class="ic no" title="Reject" data-emp="${i}" data-req="${j}" data-act="Rejected">⛔</button>`
        : "ⓘ"}</td>
    </tr>`).join("");
}

// Events
$("rows").addEventListener("click", ev => {
  const row = ev.target.closest(".row");
  if (row) showDetail(+row.dataset.emp);
});
$("hist").addEventListener("click", ev => {
  const b = ev.target.closest("button[data-act]");
  if (!b) return;
  employees[+b.dataset.emp].requests[+b.dataset.req][4] = b.dataset.act;
  showDetail(+b.dataset.emp);
});
$("backBtn").addEventListener("click", showList);
$("overviewBtn").addEventListener("click", showList);

showList();