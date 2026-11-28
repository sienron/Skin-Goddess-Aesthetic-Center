document.addEventListener("DOMContentLoaded", async () => {
  let account;
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status !== 401) {
        console.error(`Could not load account role for navigation (HTTP ${response.status}).`);
      }
      return;
    }
    account = await response.json();
  } catch (error) {
    console.error("Could not load account role for navigation:", error);
    return;
  }
  if (account.role !== "admin") return;

  const sidebar = document.querySelector(".staff-sidebar");
  const sidebarMain = sidebar?.parentElement;
  const pageContent = sidebar?.nextElementSibling;
  const nav = sidebar?.querySelector("nav");
  if (!sidebar || !sidebarMain || !pageContent || !nav) {
    console.error("Could not apply Admin navigation: the Finance sidebar layout is incomplete.");
    return;
  }

  document.body.classList.add("admin-navigation-context");
  sidebar.classList.add("admin-context-sidebar");
  sidebar.setAttribute("aria-label", "Admin navigation");
  const logo = sidebar.querySelector(".staff-sidebar-logo-wrap");
  logo?.classList.add("um-sidebar__logo");
  sidebar.querySelector(".sidebar-heading")?.classList.add("um-sidebar__label");
  sidebar.querySelector(".profile-wrap")?.classList.add("um-sidebar__account");
  sidebar.querySelector(".profile-card")?.classList.add("um-sidebar__profile");
  sidebar.querySelector(".profile-avatar")?.classList.add("um-avatar");
  sidebar.querySelector(".profile-info")?.classList.add("um-sidebar__account-details");

  function applyAdminDesktopLayout() {
    const desktop = window.matchMedia("(min-width: 1025px)").matches;
    sidebarMain.classList.toggle("um-shell", desktop);
    sidebar.classList.toggle("um-sidebar", desktop);
    pageContent.classList.toggle("um-main", desktop);
  }
  applyAdminDesktopLayout();
  window.matchMedia("(min-width: 1025px)").addEventListener("change", applyAdminDesktopLayout);

  const currentPage = window.location.pathname.split("/").pop();

  function isCurrentLink(href) {
    const [page, fragment = ""] = href.split("#");
    const hash = fragment ? `#${fragment}` : "";
    const currentHash = window.location.hash;
    if (page === "FinancesTransactions.html" && hash === "#income") {
      return currentPage === page && currentHash !== "#ledger";
    }
    return page === currentPage && hash === currentHash;
  }
  const links = [
    ["AdminDashboard.html", "Dashboard", "icons/finance-dashboard.svg"],
    ["AdminClients.html", "Clients", "icons/staff-users.svg"],
    ["AdminAppointment.html", "Appointments", "icons/staff-appointments.svg"],
    ["AdminTreatmentHistory.html", "Treatment History", "icons/staff-content.svg"],
    ["AdminInventoryManagement.html", "Inventory", "icons/staff-inventory.svg"],
    ["AdminInventoryTransactions.html", "Stock Transaction Log", "icons/finance-transactions.svg"],
    ["FinanceDashboard.html", "Dashboard", "icons/finance-dashboard.svg"],
    ["FinancesTransactions.html#income", "Income", "icons/finance-transactions.svg"],
    ["FinancesTransactions.html#ledger", "Transaction Ledger", "icons/finance-transactions.svg"],
    ["FinanceExpenses.html", "Expenses", "icons/finance-expenses.svg"],
    ["FinanceReports.html", "Reports", "icons/finance-reports.svg"],
    ["AdminInquiries.html", "Inquiries", "icons/staff-inquiries.svg"],
    ["Usermanagement.html", "User Management", "icons/staff-users.svg"],
    ["ClinicManagement.html", "Clinic Management", "icons/calendar.svg"],
    ["AdminContentManagement.html", "Content Management", "icons/staff-content.svg"],
  ];
  const groups = [
    { label: "Appointments", icon: "icons/staff-appointments.svg", pages: links.slice(1, 4) },
    { label: "Inventory", icon: "icons/staff-inventory.svg", pages: links.slice(4, 6) },
    { label: "Finance", icon: "icons/finance-transactions.svg", pages: links.slice(6, 11) },
  ];

  function makeLink([href, label, icon], child = false) {
    const link = document.createElement("a");
    link.href = href;
    link.className = `um-nav-link${child ? " admin-nav-child admin-nav-submenu-link" : ""}`;
    if (isCurrentLink(href)) {
      link.classList.add(child ? "admin-nav-submenu-link--active" : "um-nav-link--active");
      link.setAttribute("aria-current", "page");
    }
    if (!child) {
      const image = document.createElement("img");
      image.src = icon;
      image.alt = "";
      link.appendChild(image);
    }
    const text = document.createElement("span");
    text.textContent = label;
    link.appendChild(text);
    return link;
  }

  function groupElement(group, retainedMenu) {
    const section = document.createElement("section");
    section.className = "admin-nav-group";
    const active = group.pages.some(([href]) => isCurrentLink(href));
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = `admin-nav-group-toggle admin-nav-parent${active ? " is-active" : ""}`;
    toggle.setAttribute("aria-expanded", String(active));
    const menuId = `adminContext${group.label.replace(/\s/g, "")}Menu`;
    toggle.setAttribute("aria-controls", menuId);
    const image = document.createElement("img");
    image.src = group.icon;
    image.alt = "";
    const label = document.createElement("span");
    label.textContent = group.label;
    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("class", "admin-nav-chevron");
    chevron.setAttribute("aria-hidden", "true");
    chevron.setAttribute("viewBox", "0 0 20 20");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m5 7.5 5 5 5-5");
    chevron.appendChild(path);
    toggle.append(image, label, chevron);

    const menu = document.createElement("ul");
    menu.className = "admin-nav-submenu";
    menu.id = menuId;
    menu.hidden = !active;
    group.pages.forEach((page) => {
      const item = document.createElement("li");
      item.appendChild(makeLink(page, true));
      if (retainedMenu && page[0] === "FinancesTransactions.html#income") {
        item.appendChild(retainedMenu);
      }
      menu.appendChild(item);
    });
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      menu.hidden = expanded;
    });
    section.append(toggle, menu);
    if (active) section.classList.add("is-active");
    return section;
  }

  const financeViews = document.getElementById("transactionViewMenu");
  financeViews?.classList.add("admin-context-transaction-views");
  nav.replaceChildren();
  nav.classList.add("um-sidebar__nav");
  nav.setAttribute("aria-label", "Main navigation");
  nav.appendChild(makeLink(links[0]));
  groups.forEach((group) => {
    nav.appendChild(groupElement(group, group.label === "Finance" ? financeViews : null));
  });
  links.slice(11).forEach((page) => nav.appendChild(makeLink(page)));

  function refreshActiveLinks() {
    nav.querySelectorAll("a.um-nav-link").forEach((link) => {
      const child = link.classList.contains("admin-nav-submenu-link");
      const activeClass = child ? "admin-nav-submenu-link--active" : "um-nav-link--active";
      const active = isCurrentLink(link.getAttribute("href") || "");
      link.classList.toggle(activeClass, active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", refreshActiveLinks);

  const mobileLinks = document.querySelector(".mobile-nav-links");
  if (mobileLinks) {
    const makeMobileItem = ([href, label]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      item.appendChild(link);
      return item;
    };
    const financeGroup = document.createElement("li");
    financeGroup.className = "admin-mobile-nav-group";
    const financeLabel = document.createElement("span");
    financeLabel.textContent = "Finance";
    const financeItems = document.createElement("ul");
    financeItems.className = "admin-mobile-nav-submenu";
    financeItems.append(...links.slice(6, 11).map(makeMobileItem));
    financeGroup.append(financeLabel, financeItems);
    mobileLinks.replaceChildren(
      ...links.slice(0, 6).map(makeMobileItem),
      financeGroup,
      ...links.slice(11).map(makeMobileItem),
    );
  }

  const name = [account.firstName, account.lastName].filter(Boolean).join(" ");
  const profileName = document.querySelector(".inv-sidebar__account-name, .profile-name");
  const profileRole = document.querySelector(".inv-sidebar__account-role, .profile-role");
  if (profileName && name) profileName.textContent = name;
  if (profileRole) profileRole.textContent = "Admin";
});
