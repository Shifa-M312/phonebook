
const API_URL = "https://69626ab1d9d64c761907d4b9.mockapi.io/students";

let editId = "";

const form = document.getElementById("contactForm");
const contactList = document.getElementById("contactList");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const searchInput = document.getElementById("search");
const submitBtn = form.querySelector("button[type='submit']");

// Fetch and display all contacts
async function getContacts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`GET failed: ${res.status}`);
    const contacts = await res.json();
    displayContacts(contacts);
  } catch (err) {
    console.error(err);
    alert("Failed to load contacts. Check API URL or network.");
  }
}

// Display contacts
function displayContacts(list) {
  contactList.innerHTML = "";
  list.forEach(contact => {
    contactList.innerHTML += `
      <li>
        <b>${contact.name}</b> - ${contact.phone}
        <button onclick="editContact('${contact.id}')">Edit</button>
        <button onclick="deleteContact('${contact.id}')">Delete</button>
      </li>
    `;
  });
}

// Add or update contact
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const contactData = {
    name: nameInput.value,
    phone: phoneInput.value,
  };

  if (!contactData.name || !contactData.phone) {
    alert("Please fill all fields.");
    return;
  }

  try {
    if (editId) {
      const res = await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactData),
      });
      if (!res.ok) throw new Error(`Update failed: ${res.status}`);
      editId = "";
      submitBtn.innerText = "Add Contact";
    } else {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactData),
      });
      if (!res.ok) throw new Error(`Add failed: ${res.status}`);
    }

    form.reset();
    await getContacts();
  } catch (err) {
    console.error(err);
    alert("Save failed. Check API URL, network, or payload.");
  }
});

// Edit contact
async function editContact(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error(`GET by id failed: ${res.status}`);
    const contact = await res.json();

    nameInput.value = contact.name || "";
    phoneInput.value = contact.phone || "";

    editId = id;
    submitBtn.innerText = "Update Contact";
  } catch (err) {
    console.error(err);
    alert("Failed to load contact for editing.");
  }
}

// Delete contact
async function deleteContact(id) {
  if (!confirm("Delete this contact?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`DELETE failed: ${res.status}`);
    await getContacts();
  } catch (err) {
    console.error(err);
    alert("Delete failed.");
  }
}

// Search contacts
searchInput.addEventListener("input", async function () {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`GET failed: ${res.status}`);
    const contacts = await res.json();

    const query = searchInput.value.toLowerCase();
    const result = contacts.filter(contact =>
      (contact.name || "").toLowerCase().includes(query) ||
      (contact.phone || "").includes(query)
    );

    displayContacts(result);
  } catch (err) {
    console.error(err);
  }
});

// Initial load
getContacts();