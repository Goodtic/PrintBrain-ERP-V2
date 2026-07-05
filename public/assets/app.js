let CURRENT_USER = JSON.parse(localStorage.getItem("pb_user") || "null");

function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.add("hide"));
  document.getElementById(id).classList.remove("hide");
}

function showApp(){
  loginBox.classList.add("hide");
  app.classList.remove("hide");

  welcome.innerText =
    CURRENT_USER.name + " (" + CURRENT_USER.role + ")";

  showPage("dashboardPage");
  loadDashboard();
  loadCustomers();
  loadUsers();
  loadPurchase();
  loadJobs();
}

function showLogin(){
  loginBox.classList.remove("hide");
  app.classList.add("hide");
}

async function login(){
  const r = await fetch("/api/login",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({
      username:username.value,
      password:password.value
    })
  });

  const d = await r.json();

  if(!d.ok){
    loginMsg.innerText = d.error;
    return;
  }

  CURRENT_USER = d.user;
  localStorage.setItem("pb_user", JSON.stringify(CURRENT_USER));

  showApp();
}

function logout(){
  localStorage.removeItem("pb_user");
  CURRENT_USER = null;
  showLogin();
}

if(CURRENT_USER){
  showApp();
}else{
  showLogin();
}
async function loadDashboard(){
  const r = await fetch("/api/dashboard");
  const d = await r.json();

  dashCards.innerHTML =
    '<div class="card"><h3>👥 Customers</h3><h1>' + d.customers + '</h1></div>' +
    '<div class="card"><h3>📋 Quotations</h3><h1>' + d.quotations + '</h1></div>' +
    '<div class="card"><h3>📦 Stock</h3><h1>' + d.stock + '</h1></div>' +
    '<div class="card"><h3>👤 Users</h3><h1>' + d.users + '</h1></div>';
}
async function loadCustomers(){

  const r = await fetch("/api/customers");
  const d = await r.json();

  customerList.innerHTML = "";

  (d.customers || []).forEach(c=>{

    customerList.innerHTML +=
      '<div class="card">' +
      '<b>' + (c.company_name || "") + '</b><br>' +
      'Contact : ' + (c.contact_person || "") + '<br>' +
      'Mobile : ' + (c.mobile || "") + '<br>' +
      'Email : ' + (c.email || "") +
      '</div>';

  });

}

async function saveCustomer(){

  const r = await fetch("/api/customer/save",{

    method:"POST",

    headers:{
      "content-type":"application/json"
    },

    body:JSON.stringify({

      customer_code:ccode.value,
      company_name:ccompany.value,
      contact_person:cperson.value,
      mobile:cmobile.value,
      whatsapp:cwhatsapp.value,
      email:cemail.value,
      gst_no:cgst.value,
      address:caddress.value,
      credit_limit:ccredit.value,
      payment_terms:cpayment.value,
      notes:cnotes.value

    })

  });

  const d = await r.json();

  if(d.ok){

    alert("Customer Saved");

    loadCustomers();
    loadDashboard();

  }

}
async function loadUsers(){
  const r = await fetch("/api/users");
  const d = await r.json();

  usersList.innerHTML = "";

  (d.users || []).forEach(u=>{
    usersList.innerHTML +=
      '<div class="card">' +
      '<b>' + (u.name || "") + '</b><br>' +
      'Username : ' + (u.username || "") + '<br>' +
      'Role : ' + (u.role || "") + '<br>' +
      'Mobile : ' + (u.mobile || "") +
      '</div>';
  });
}

async function saveUser(){
  const r = await fetch("/api/user/save",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({
      name:uname.value,
      username:uusername.value,
      password:upassword.value,
      role:urole.value,
      mobile:umobile.value,
      permissions:upermissions.value
    })
  });

  const d = await r.json();

  if(d.ok){
    alert("User Saved");
    loadUsers();
    loadDashboard();
  }
}
let calcValue = "0";
let activeInput = null;

document.addEventListener("focusin", e=>{
  if(
    e.target.tagName=="INPUT" ||
    e.target.tagName=="TEXTAREA"
  ){
    activeInput = e.target;
  }
});

function openCalc(){
  calcBox.classList.remove("hide");
}

function closeCalc(){
  calcBox.classList.add("hide");
}

function calcPress(v){

  if(calcValue=="0")
    calcValue="";

  calcValue += v;

  calcDisplay.innerText = calcValue;
}

function calcClear(){

  calcValue="0";

  calcDisplay.innerText="0";

}

function calcBack(){

  calcValue =
    calcValue.slice(0,-1);

  if(calcValue=="")
    calcValue="0";

  calcDisplay.innerText=calcValue;

}

function calcEqual(){

  try{

    calcValue =
      eval(calcValue).toString();

  }catch{

    calcValue="Error";

  }

  calcDisplay.innerText=calcValue;

}

function useCalcResult(){

  if(activeInput){

    activeInput.value = calcValue;

    activeInput.focus();

  }

  closeCalc();

}
async function loadPurchase(){
  const r = await fetch("/api/purchase");
  const d = await r.json();

  purchaseList.innerHTML = "";

  (d.requests || []).forEach(p=>{
    purchaseList.innerHTML +=
      '<div class="card">' +
      '<b>' + p.request_no + '</b><br>' +
      'Material: ' + (p.material_name || '') + '<br>' +
      'Required: ' + p.required_qty + ' ' + (p.unit || '') + '<br>' +
      'Available: ' + p.available_qty + '<br>' +
      'Shortage: <b style="color:red">' + p.shortage_qty + '</b><br>' +
      'Status: ' + p.status +
      '</div>';
  });
}

async function createPurchase(){
  const shortage = Number(prRequiredQty.value || 0) - Number(prAvailableQty.value || 0);
  prShortageQty.value = shortage > 0 ? shortage : 0;

  const r = await fetch("/api/purchase/create",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({
      job_no:prJobNo.value,
      purchase_purpose: prPurpose.value,
      material_type:"Paper",
      material_name:prMaterialName.value,
      required_qty:prRequiredQty.value,
      available_qty:prAvailableQty.value,
      shortage_qty:prShortageQty.value,
      unit:prUnit.value || "sheet",
      assigned_to:prAssignedTo.value,
      requested_by:CURRENT_USER?.name || "",
      notes:prNotes.value
    })
  });

  const d = await r.json();
  if(d.ok){
    alert("Purchase Request Created: " + d.request_no);
    loadPurchase();
  }
}
async function loadJobs(){
  const r = await fetch("/api/jobs");
  const d = await r.json();

  jobList.innerHTML = "";

  (d.jobs || []).forEach(j=>{
    jobList.innerHTML +=
      '<div class="card">' +
      '<b>' + j.job_no + '</b><br>' +
      'Customer: ' + (j.customer_name || "") + '<br>' +
      'Work: ' + (j.work_type || "") + '<br>' +
      'Priority: ' + (j.priority || "") + '<br>' +
      'Delivery: ' + (j.delivery_date || "") + '<br>' +
      'Status: <b>' + (j.status || "") + '</b>' +
      '</div>';
  });
}

async function createJobOrder(){
  const r = await fetch("/api/job/create",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({
      customer_name:jobCustomer.value,
      quotation_no:jobQuotation.value,
      work_type:jobWorkType.value,
      work_details:jobDetails.value,
      priority:jobPriority.value,
      delivery_date:jobDelivery.value,
      remarks:jobRemarks.value,
      created_by:CURRENT_USER?.name || ""
    })
  });

  const d = await r.json();

  if(d.ok){
    alert("Job Order Created: " + d.job_no);
    loadJobs();
  }
}