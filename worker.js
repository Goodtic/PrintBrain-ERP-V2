import { login } from "./api/login.js";
import { dashboard } from "./api/dashboard.js";
import { getCustomers, saveCustomer } from "./api/customer.js";
import { getUsers, saveUser } from "./api/users.js";
import { getPurchaseRequests, createPurchaseRequest } from "./api/purchase.js";
import { getJobs, createJob } from "./api/job.js";
import {
  searchMaterials,
  createMaterialFromQuotation,
  convertQuotationToJob
} from "./api/quotation.js";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({ ok:true, app:"PrintBrain ERP V2", status:"Running" });
    }

    if (url.pathname === "/api/login" && request.method === "POST") return login(request, env);
    if (url.pathname === "/api/dashboard") return dashboard(env);

    if (url.pathname === "/api/customers") return getCustomers(env);
    if (url.pathname === "/api/customer/save" && request.method === "POST") return saveCustomer(request, env);

    if (url.pathname === "/api/users") return getUsers(env);
    if (url.pathname === "/api/user/save" && request.method === "POST") return saveUser(request, env);

    if (url.pathname === "/api/purchase") return getPurchaseRequests(env);
    if (url.pathname === "/api/purchase/create" && request.method === "POST") return createPurchaseRequest(request, env);

    if (url.pathname === "/api/jobs") return getJobs(env);
    if (url.pathname === "/api/job/create" && request.method === "POST") return createJob(request, env);

    if (url.pathname === "/api/materials/search") return searchMaterials(request, env);
    if (url.pathname === "/api/material/create-from-quotation" && request.method === "POST") {
  return createMaterialFromQuotation(request, env);
}

if (url.pathname === "/api/quotation/convert-to-job" && request.method === "POST") {
  return convertQuotationToJob(request, env);
}
    if (url.pathname === "/api/material/create-from-quotation" && request.method === "POST") {
      return createMaterialFromQuotation(request, env);
    }

    return env.ASSETS.fetch(request);
  }
};